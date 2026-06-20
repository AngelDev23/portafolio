import "server-only"
import { createAdminClient } from "@/lib/supabase/admin"
import { getChannelInviteUrl, sendMessage } from "@/lib/telegram"

// ─────────────────────────────────────────────────────────────────────────────
// Núcleo del state machine del funnel. TODA transición de estado de un lead vive
// AQUÍ: punto único de auditoría = la garantía "ningún lead en el limbo".
//
// Estados (leads.status):
//   new → active → nurturing → cold → archived        (camino sin compra)
//   buyer → customer                                   (camino con compra)
//   unsubscribed/archived = únicos terminales de verdad.
//
// Invariantes:
//   1. Fin de secuencia sin compra → endSequence() → 'nurturing' (canal). Nunca active+null.
//   2. Compra → ascendOnPurchase() → siguiente peldaño o 'customer'.
//   3. recoverLimbo() (watchdog) recupera cualquier huérfano aunque haya un bug.
// ─────────────────────────────────────────────────────────────────────────────

type AdminClient = ReturnType<typeof createAdminClient>

/** Cuándo toca el primer mensaje de una secuencia (o null si no tiene pasos). */
async function firstStepDueAt(
  supabase: AdminClient,
  sequenceId: string,
): Promise<string | null> {
  const { data } = await supabase
    .from("sequence_messages")
    .select("delay_minutes")
    .eq("sequence_id", sequenceId)
    .eq("step_order", 1)
    .maybeSingle()
  if (!data) return null
  return new Date(Date.now() + (data.delay_minutes as number) * 60_000).toISOString()
}

/** Inscribe un lead en una secuencia → 'active'. No pisa a compradores/clientes. */
export async function enrollInSequence(
  supabase: AdminClient,
  leadId: string,
  sequenceId: string,
) {
  const nextAt = await firstStepDueAt(supabase, sequenceId)
  await supabase
    .from("leads")
    .update({
      status: "active",
      sequence_id: sequenceId,
      sequence_step: 0,
      next_message_at: nextAt,
    })
    .eq("id", leadId)
    .neq("status", "buyer")
    .neq("status", "customer")
}

/**
 * Secuencia terminada sin compra → al canal ('nurturing'). Mata el limbo active+null.
 *
 * Si hay canal configurado y el lead venía de un estado pre-nurturing, le mandamos
 * un último Telegram entregándole el invite: ningún lead cae al maratón en silencio.
 * El update es transicional (filtra por status != nurturing) → idempotente: si se
 * llama dos veces, el segundo no envía mensaje (no hay filas afectadas).
 *
 * Convención de copy para las secuencias: NO uses {{channel}} en el último msg del
 * drip; el msg de cierre lo emite esta función para evitar dobles pings.
 */
export async function endSequence(supabase: AdminClient, leadId: string) {
  const { data: updated } = await supabase
    .from("leads")
    .update({ status: "nurturing", next_message_at: null })
    .eq("id", leadId)
    .not("status", "in", "(buyer,customer,nurturing)")
    .select("telegram_id")

  const lead = updated?.[0]
  if (!lead?.telegram_id) return

  const channel = getChannelInviteUrl()
  if (!channel) return

  await sendMessage(
    lead.telegram_id as number,
    "📡 Hasta aquí esta serie. Si te ha servido, te dejo el canal — ahí sigo soltando workflows, recursos y noticias de IA que de verdad te ahorran horas.",
    { buttons: [{ text: "📡 Entrar al canal", url: channel }] },
  )
  await supabase
    .from("funnel_events")
    .insert({ lead_id: leadId, type: "message_sent", metadata: { kind: "channel_handoff" } })
}

/** Tras una compra confirmada: sube al siguiente peldaño (next_offer_id) o → 'customer'. */
export async function ascendOnPurchase(
  supabase: AdminClient,
  leadId: string,
  purchasedOfferId: string,
) {
  const { data: purchased } = await supabase
    .from("offers")
    .select("next_offer_id")
    .eq("id", purchasedOfferId)
    .maybeSingle()
  const nextOfferId = (purchased?.next_offer_id as string | null) ?? null

  // Sin siguiente peldaño → arriba del todo → cliente (fidelización/cross-sell vía canal).
  // Transicional + envío del canal igual que endSequence: ningún lead muere mudo.
  if (!nextOfferId) {
    const { data: updated } = await supabase
      .from("leads")
      .update({ status: "customer", next_message_at: null })
      .eq("id", leadId)
      .neq("status", "customer")
      .select("telegram_id")

    const lead = updated?.[0]
    const channel = getChannelInviteUrl()
    if (lead?.telegram_id && channel) {
      await sendMessage(
        lead.telegram_id as number,
        "🎉 Estás dentro. Te dejo el canal — ahí van workflows, recursos y noticias de IA que de verdad te ahorran horas.",
        { buttons: [{ text: "📡 Entrar al canal", url: channel }] },
      )
      await supabase
        .from("funnel_events")
        .insert({ lead_id: leadId, type: "message_sent", metadata: { kind: "channel_handoff_top" } })
    }
    return
  }

  // ¿El siguiente peldaño tiene una secuencia que lo vende? Si sí, lo inscribimos.
  const { data: next } = await supabase
    .from("offers")
    .select("sequence_id")
    .eq("id", nextOfferId)
    .maybeSingle()
  const seqId = (next?.sequence_id as string | null) ?? null

  if (seqId) {
    const nextAt = await firstStepDueAt(supabase, seqId)
    await supabase
      .from("leads")
      .update({
        status: "active",
        sequence_id: seqId,
        sequence_step: 0,
        next_message_at: nextAt,
        current_offer_id: nextOfferId,
      })
      .eq("id", leadId)
  } else {
    await supabase
      .from("leads")
      .update({ status: "customer", next_message_at: null, current_offer_id: nextOfferId })
      .eq("id", leadId)
  }
}

/**
 * Watchdog anti-limbo: recupera leads en estado no-terminal sin acción programada
 * e inactivos. Aunque una transición se escape por un bug, esto los re-encola →
 * imposible que un lead se quede en el limbo permanentemente.
 */
export async function recoverLimbo(
  supabase: AdminClient,
  limboHours = 48,
): Promise<number> {
  const cutoff = new Date(Date.now() - limboHours * 3_600_000).toISOString()
  const { data: stuck } = await supabase
    .from("leads")
    .select("id, sequence_id")
    .in("status", ["new", "active"])
    .is("next_message_at", null)
    .lt("last_active_at", cutoff)
    .limit(100)

  let recovered = 0
  for (const lead of stuck ?? []) {
    if (lead.sequence_id) {
      // Re-encolar: el runner retomará la secuencia en el próximo tick.
      await supabase
        .from("leads")
        .update({ status: "active", next_message_at: new Date().toISOString() })
        .eq("id", lead.id)
    } else {
      // Sin secuencia → al canal.
      await supabase.from("leads").update({ status: "nurturing" }).eq("id", lead.id)
    }
    await supabase
      .from("funnel_events")
      .insert({ lead_id: lead.id, type: "watchdog", metadata: { recovered: true } })
    recovered++
  }
  return recovered
}

/**
 * Link de pago personalizado para la secuencia de un lead: el checkout_url del
 * offer que vende esa secuencia + ?client_reference_id=<leadId>__<offerId>.
 * El cron sustituye {{checkout}} en los mensajes con esto.
 */
export async function checkoutLinkForSequence(
  supabase: AdminClient,
  sequenceId: string,
  leadId: string,
): Promise<string | null> {
  const { data: offer } = await supabase
    .from("offers")
    .select("id, checkout_url")
    .eq("sequence_id", sequenceId)
    .eq("status", "active")
    .limit(1)
    .maybeSingle()
  if (!offer?.checkout_url) return null
  const sep = (offer.checkout_url as string).includes("?") ? "&" : "?"
  return `${offer.checkout_url}${sep}client_reference_id=${leadId}__${offer.id}`
}
