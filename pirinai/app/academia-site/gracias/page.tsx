import { createAdminClient } from "@/lib/supabase/admin"

// Página de confirmación post-pago de Stripe. El Payment Link redirige aquí
// con ?session_id=<stripe_checkout_session_id>. La lógica de cobro y entrega
// vive en el webhook (/api/webhooks/stripe); esta página solo da UX:
// "Pagado ✓ — mira tu Telegram (y, por si acaso, aquí está el directo)".
//
// Race condition consciente: la página puede renderizarse ANTES de que el
// webhook procese la compra. Si no encontramos el row, el fallback genérico
// sigue siendo útil ("te llega en segundos al bot").

export const dynamic = "force-dynamic"

export const metadata = {
  title: "¡Pagado! · Pirinai",
  robots: { index: false, follow: false },
}

type PurchaseLookup = {
  offerName: string | null
  deliverableUrl: string | null
}

async function lookupPurchase(sessionId: string): Promise<PurchaseLookup> {
  try {
    const supabase = createAdminClient()
    const { data: purchase } = await supabase
      .from("funnel_purchases")
      .select("offer_id")
      .eq("stripe_session_id", sessionId)
      .maybeSingle()
    const offerId = (purchase?.offer_id as string | null) ?? null
    if (!offerId) return { offerName: null, deliverableUrl: null }
    const { data: offer } = await supabase
      .from("offers")
      .select("name, deliverable_url")
      .eq("id", offerId)
      .maybeSingle()
    return {
      offerName: (offer?.name as string | null) ?? null,
      deliverableUrl: (offer?.deliverable_url as string | null) ?? null,
    }
  } catch {
    return { offerName: null, deliverableUrl: null }
  }
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id } = await searchParams
  const purchase = session_id
    ? await lookupPurchase(session_id)
    : { offerName: null, deliverableUrl: null }

  const botUsername = process.env.TELEGRAM_BOT_USERNAME?.replace(/^@/, "").trim() ?? ""
  const botUrl = botUsername ? `https://t.me/${botUsername}` : null

  return (
    <main
      className="flex min-h-screen items-center justify-center px-6 py-16"
      style={{ background: "#0A0418", color: "white" }}
    >
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="text-6xl" aria-hidden>
          🎉
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight">¡Pagado!</h1>
          {purchase.offerName && (
            <p className="text-lg text-white/80">
              <span className="font-medium">{purchase.offerName}</span> · recibido.
            </p>
          )}
          <p className="text-white/70">
            Te lo he mandado a tu Telegram. Abre el bot para encontrarlo.
          </p>
        </div>

        {botUrl && (
          <a
            href={botUrl}
            className="inline-block rounded-md px-6 py-3 font-medium text-white transition"
            style={{ background: "#FF1A8C" }}
          >
            📡 Abrir el bot en Telegram
          </a>
        )}

        {purchase.deliverableUrl && (
          <div className="space-y-3 border-t border-white/10 pt-6">
            <p className="text-sm text-white/60">Por si acaso, también lo tienes aquí:</p>
            <a
              href={purchase.deliverableUrl}
              className="inline-block rounded-md border px-6 py-3 font-medium transition"
              style={{ borderColor: "#00E5FF", color: "#00E5FF" }}
            >
              📥 Descargar directo
            </a>
          </div>
        )}

        <p className="pt-4 text-xs text-white/40">
          ¿Algún problema? Responde al bot en Telegram y te leemos.
        </p>
      </div>
    </main>
  )
}
