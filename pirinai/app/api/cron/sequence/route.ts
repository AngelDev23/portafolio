import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getChannelInviteUrl, sendMessage, type InlineUrlButton } from "@/lib/telegram"
import { endSequence, recoverLimbo, checkoutLinkForSequence } from "@/lib/funnel"
import { alertOps } from "@/lib/alert"

// Runner de la secuencia de subida. Vercel Cron lo llama cada X min (vercel.json).
// Busca leads "vencidos" (next_message_at <= now), envía el siguiente mensaje y
// programa el posterior. Cuando no hay más pasos, deja next_message_at = null
// (el lead cae al "maratón" del canal).

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function GET(request: Request) {
  // Vercel manda Authorization: Bearer <CRON_SECRET> si CRON_SECRET está definido.
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret && request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const supabase = createAdminClient()
  const now = new Date().toISOString()

  try {
  const { data: dueLeads } = await supabase
    .from("leads")
    .select("id, telegram_id, sequence_id, sequence_step")
    .eq("status", "active")
    .not("next_message_at", "is", null)
    .lte("next_message_at", now)
    .limit(50)

  let sent = 0
  let failed = 0
  for (const lead of dueLeads ?? []) {
    // Un fallo en un lead (envío caído, etc.) no debe abortar el lote: se loguea
    // y, como no avanzamos next_message_at, ese lead reintenta en el próximo tick.
    try {
      if (!lead.sequence_id || !lead.telegram_id) continue

      // Claim atómico anti-doble-envío: marcamos el lead con un lease corto.
      // El UPDATE solo afecta la fila si SIGUE vencida (next_message_at <= now);
      // si una ejecución solapada del cron ya la tomó, devuelve 0 filas y la
      // saltamos → imposible enviar el mismo mensaje dos veces. Usamos un lease
      // (no null) para que, si el envío falla más abajo, el lead vuelva a estar
      // vencido pronto en vez de caer al limbo del watchdog (48h).
      const leaseUntil = new Date(Date.now() + 5 * 60_000).toISOString()
      const { data: claimed } = await supabase
        .from("leads")
        .update({ next_message_at: leaseUntil })
        .eq("id", lead.id)
        .eq("status", "active")
        .not("next_message_at", "is", null)
        .lte("next_message_at", now)
        .select("id")
      if (!claimed || claimed.length === 0) continue

      const nextStep = (lead.sequence_step as number) + 1

      const { data: msg } = await supabase
        .from("sequence_messages")
        .select("body, buttons")
        .eq("sequence_id", lead.sequence_id)
        .eq("step_order", nextStep)
        .maybeSingle()

      if (!msg) {
        // sequence_step apunta más allá del último mensaje → al canal.
        await endSequence(supabase, lead.id)
        continue
      }

      let body = msg.body as string
      // sequence_messages.buttons solo lleva URL buttons (los redactó el
      // agente del funnel). Si en el futuro necesitamos callback_data en el
      // drip, hay que cambiar este tipo y el contrato del JSONB.
      let buttons = (msg.buttons as InlineUrlButton[] | null) ?? undefined

      // Inyecta el link de pago personalizado donde haya {{checkout}}.
      const needsCheckout =
        body.includes("{{checkout}}") ||
        (buttons?.some((b) => b.url.includes("{{checkout}}")) ?? false)
      if (needsCheckout) {
        const checkout = await checkoutLinkForSequence(supabase, lead.sequence_id, lead.id)
        if (checkout) {
          body = body.replaceAll("{{checkout}}", checkout)
          buttons = buttons?.map((b) => ({ ...b, url: b.url.replaceAll("{{checkout}}", checkout) }))
        }
      }

      // Inyecta el invite del canal donde haya {{channel}}. Sin canal configurado,
      // el placeholder queda como string vacío (no rompe el envío).
      const needsChannel =
        body.includes("{{channel}}") ||
        (buttons?.some((b) => b.url.includes("{{channel}}")) ?? false)
      if (needsChannel) {
        const channel = getChannelInviteUrl() ?? ""
        body = body.replaceAll("{{channel}}", channel)
        buttons = buttons?.map((b) => ({ ...b, url: b.url.replaceAll("{{channel}}", channel) }))
      }

      await sendMessage(lead.telegram_id as number, body, { buttons })
      sent++

      // ¿Hay otro paso? Programa el siguiente con su delay.
      const { data: following } = await supabase
        .from("sequence_messages")
        .select("delay_minutes")
        .eq("sequence_id", lead.sequence_id)
        .eq("step_order", nextStep + 1)
        .maybeSingle()

      if (following) {
        await supabase
          .from("leads")
          .update({
            sequence_step: nextStep,
            next_message_at: new Date(
              Date.now() + (following.delay_minutes as number) * 60_000,
            ).toISOString(),
          })
          .eq("id", lead.id)
      } else {
        // Acabamos de mandar el ÚLTIMO mensaje → al canal (invariante anti-limbo).
        await supabase.from("leads").update({ sequence_step: nextStep }).eq("id", lead.id)
        await endSequence(supabase, lead.id)
      }

      await supabase
        .from("funnel_events")
        .insert({ lead_id: lead.id, type: "message_sent", metadata: { step: nextStep } })
    } catch (err) {
      failed++
      console.error("[cron/sequence] error con lead", lead.id, err)
      await alertOps("cron/sequence", err, { leadId: lead.id })
    }
  }

  // Watchdog: red de seguridad contra cualquier lead que se haya quedado en limbo.
  const recovered = await recoverLimbo(supabase)

  return NextResponse.json({ ok: true, due: dueLeads?.length ?? 0, sent, failed, recovered })
  } catch (err) {
    // Fallo total del tick (Supabase caído, etc.): el cron reintenta solo en el
    // próximo schedule, pero necesitamos enterarnos ahora.
    console.error("[cron/sequence] fallo total del tick", err)
    await alertOps("cron/sequence", err, { fatal: true })
    return NextResponse.json({ ok: false, error: "cron failed" }, { status: 500 })
  }
}
