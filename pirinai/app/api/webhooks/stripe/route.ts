import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { ascendOnPurchase } from "@/lib/funnel"
import { sendMessage } from "@/lib/telegram"
import { verifyStripeSignature } from "@/lib/stripe-signature"
import { alertOps } from "@/lib/alert"

// Webhook de Stripe SIN SDK: verifica la firma con HMAC-SHA256 (lo mismo que hace
// stripe.webhooks.constructEvent por dentro) y, en checkout.session.completed,
// registra la compra y sube al lead de peldaño (lib/funnel.ascendOnPurchase).

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type CheckoutSession = {
  id?: string
  client_reference_id?: string | null
  amount_total?: number | null
  currency?: string | null
  metadata?: Record<string, string> | null
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) {
    return NextResponse.json(
      { received: true, note: "STRIPE_WEBHOOK_SECRET no configurado" },
      { status: 200 },
    )
  }

  // IMPORTANTE: la firma se valida sobre el cuerpo CRUDO, no sobre el JSON parseado.
  const rawBody = await request.text()
  if (!verifyStripeSignature(rawBody, request.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "firma inválida" }, { status: 400 })
  }

  let event: { type?: string; data?: { object?: CheckoutSession } }
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: "json inválido" }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    try {
      await handleCheckoutCompleted(event.data?.object ?? {})
    } catch (err) {
      console.error("[stripe] error en checkout.session.completed", err)
      // Pago cobrado que no se procesó: alerta inmediata al grupo. 200 igualmente,
      // un fallo nuestro no debe provocar reintentos en bucle de Stripe.
      await alertOps("stripe/checkout", err)
    }
  }

  return NextResponse.json({ received: true }, { status: 200 })
}

async function handleCheckoutCompleted(session: CheckoutSession) {
  // Atribución. Contrato: el link de pago lleva
  //   ?client_reference_id=<leadId>__<offerId>
  // (lo construye el bot al enviar la oferta). Fallback: metadata.lead_id/offer_id.
  let leadId: string | null = null
  let offerId: string | null = null

  const ref = session.client_reference_id ?? null
  if (ref && ref.includes("__")) {
    const [l, o] = ref.split("__")
    leadId = l || null
    offerId = o || null
  }
  leadId = leadId ?? session.metadata?.lead_id ?? null
  offerId = offerId ?? session.metadata?.offer_id ?? null

  if (!leadId || !offerId) {
    console.warn("[stripe] checkout sin lead_id/offer_id atribuible", { ref })
    return
  }

  const supabase = createAdminClient()
  const sessionId = session.id ?? null

  // Idempotencia: Stripe puede reenviar el evento.
  if (sessionId) {
    const { data: existing } = await supabase
      .from("funnel_purchases")
      .select("id")
      .eq("stripe_session_id", sessionId)
      .maybeSingle()
    if (existing) return
  }

  await supabase.from("funnel_purchases").insert({
    lead_id: leadId,
    offer_id: offerId,
    stripe_session_id: sessionId,
    amount_cents: session.amount_total ?? null,
    currency: session.currency ?? "eur",
    status: "paid",
  })

  await supabase.from("funnel_events").insert({
    lead_id: leadId,
    type: "purchase",
    offer_id: offerId,
    metadata: { stripe_session_id: sessionId },
  })

  // Entregable post-pago: si la oferta declara `deliverable_url`, se lo
  // mandamos al comprador por Telegram aquí mismo. Independiente de la
  // ascensión: aunque falle el envío (Telegram caído, lead sin telegram_id),
  // la compra ya está registrada arriba y ascendOnPurchase corre igualmente.
  // Idempotencia ya cubierta por el check de funnel_purchases.stripe_session_id.
  try {
    const [{ data: offer }, { data: lead }] = await Promise.all([
      supabase
        .from("offers")
        .select("name, deliverable_url")
        .eq("id", offerId)
        .maybeSingle(),
      supabase
        .from("leads")
        .select("telegram_id")
        .eq("id", leadId)
        .maybeSingle(),
    ])
    const deliverableUrl = (offer?.deliverable_url as string | null) ?? null
    const telegramId = (lead?.telegram_id as number | null) ?? null
    if (deliverableUrl && telegramId) {
      const name = escapeHtml((offer?.name as string | null) ?? "Tu compra")
      await sendMessage(
        telegramId,
        `🎁 <b>${name}</b>\n\n¡Gracias! Aquí tienes el entregable:`,
        { buttons: [{ text: "📥 Descargar", url: deliverableUrl }] },
      )
      await supabase.from("funnel_events").insert({
        lead_id: leadId,
        offer_id: offerId,
        type: "deliver",
        metadata: { post_purchase: true, stripe_session_id: sessionId },
      })
    } else if (!deliverableUrl) {
      // Oferta sin entregable — perfectamente válido (no rompe).
    } else if (!telegramId) {
      console.warn("[stripe] comprador sin telegram_id; no se envía entregable", { leadId })
    }
  } catch (err) {
    console.error("[stripe] error enviando entregable post-pago", err)
    // No reescalar: la compra ya está, vamos a ascender igualmente.
  }

  // Cierra el camino del comprador: sube al siguiente peldaño (o → customer).
  await ascendOnPurchase(supabase, leadId, offerId)
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}
