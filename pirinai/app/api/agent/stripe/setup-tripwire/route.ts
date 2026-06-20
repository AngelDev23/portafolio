import { NextResponse, type NextRequest } from "next/server"
import { guardAgent } from "@/lib/agent-auth"

/**
 * Crea product + price + payment_link + (opcional) webhook en Stripe.
 * Wrap server-side de scripts/stripe-setup.mjs — saca la STRIPE_SECRET_KEY
 * del agente, que solo necesita el FUNNEL_AGENT_SECRET para llamar aquí.
 *
 * Body JSON:
 *   {
 *     slug: string,                   // identificador del tripwire (informativo en logs)
 *     name: string,                   // nombre comercial
 *     amount_cents: number,           // entero positivo
 *     currency?: string,              // 'eur' por defecto
 *     mode: 'test' | 'live',          // explícito; LIVE solo si el agente lo pidió a propósito
 *     create_webhook?: boolean,       // por defecto true (recrea el endpoint en el entorno solicitado)
 *   }
 *
 * Auth elegida por mode:
 *   - mode='test' → STRIPE_SECRET_KEY_TEST (o cae a STRIPE_SECRET_KEY/STRIPE_KEY si la única configurada es test).
 *   - mode='live' → STRIPE_SECRET_KEY_LIVE (o STRIPE_SECRET_KEY si empieza por sk_live_/rk_live_).
 *
 * Devuelve: { price_id, payment_link, webhook_secret | null, mode }
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const WEBHOOK_URL = "https://academia.pirinai.com/api/webhooks/stripe"

const AMOUNT_MIN = 100 // 1 €
const AMOUNT_MAX = 99999 // 999,99 €
const SLUG_RE = /^[a-z0-9-]{2,64}$/
const ALLOWED_CURRENCIES = new Set(["eur", "usd"])

type Body = {
  slug?: unknown
  name?: unknown
  amount_cents?: unknown
  currency?: unknown
  mode?: unknown
  create_webhook?: unknown
}

function pickStripeKey(mode: "test" | "live"): { key: string | null; envUsed: string } {
  if (mode === "test") {
    const t = process.env.STRIPE_SECRET_KEY_TEST
    if (t && (t.startsWith("sk_test_") || t.startsWith("rk_test_"))) {
      return { key: t, envUsed: "STRIPE_SECRET_KEY_TEST" }
    }
    // Fallback: la STRIPE_SECRET_KEY genérica si está en modo test.
    const g = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_KEY
    if (g && (g.startsWith("sk_test_") || g.startsWith("rk_test_"))) {
      return { key: g, envUsed: process.env.STRIPE_SECRET_KEY ? "STRIPE_SECRET_KEY" : "STRIPE_KEY" }
    }
    return { key: null, envUsed: "(falta STRIPE_SECRET_KEY_TEST)" }
  }
  // mode === 'live'
  const l = process.env.STRIPE_SECRET_KEY_LIVE
  if (l && (l.startsWith("sk_live_") || l.startsWith("rk_live_"))) {
    return { key: l, envUsed: "STRIPE_SECRET_KEY_LIVE" }
  }
  const g = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_KEY
  if (g && (g.startsWith("sk_live_") || g.startsWith("rk_live_"))) {
    return { key: g, envUsed: process.env.STRIPE_SECRET_KEY ? "STRIPE_SECRET_KEY" : "STRIPE_KEY" }
  }
  return { key: null, envUsed: "(falta STRIPE_SECRET_KEY_LIVE)" }
}

async function stripeCall<T = Record<string, unknown>>(
  key: string,
  path: string,
  params: Record<string, string>,
): Promise<{ ok: boolean; data: T | { error?: { message?: string } } }> {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params).toString(),
  })
  const data = (await res.json()) as T
  return { ok: res.ok, data }
}

export async function POST(request: NextRequest) {
  const guard = guardAgent(request, "FUNNEL_AGENT_SECRET")
  if (guard) return guard

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Body JSON inválido" }, { status: 400 })
  }

  // ── Validación de inputs (whitelisting estricto) ───────────────────────
  const slug = typeof body.slug === "string" ? body.slug : ""
  const name = typeof body.name === "string" ? body.name.trim() : ""
  const amount_cents = typeof body.amount_cents === "number" ? body.amount_cents : NaN
  const currency = (typeof body.currency === "string" ? body.currency : "eur").toLowerCase()
  const mode = body.mode === "live" ? "live" : body.mode === "test" ? "test" : null
  const create_webhook = body.create_webhook === false ? false : true

  if (!SLUG_RE.test(slug)) {
    return NextResponse.json({ error: "slug inválido (a-z 0-9 -, 2..64)" }, { status: 400 })
  }
  if (!name || name.length > 120) {
    return NextResponse.json({ error: "name requerido (≤120 chars)" }, { status: 400 })
  }
  if (!Number.isInteger(amount_cents) || amount_cents < AMOUNT_MIN || amount_cents > AMOUNT_MAX) {
    return NextResponse.json(
      { error: `amount_cents debe ser entero ${AMOUNT_MIN}..${AMOUNT_MAX}` },
      { status: 400 },
    )
  }
  if (!ALLOWED_CURRENCIES.has(currency)) {
    return NextResponse.json(
      { error: `currency no permitida (allowlist: ${Array.from(ALLOWED_CURRENCIES).join(", ")})` },
      { status: 400 },
    )
  }
  if (!mode) {
    return NextResponse.json({ error: "mode requerido: 'test' o 'live'" }, { status: 400 })
  }

  const { key, envUsed } = pickStripeKey(mode)
  if (!key) {
    return NextResponse.json(
      { error: `Stripe key no configurada en este entorno: ${envUsed}` },
      { status: 500 },
    )
  }

  // ── Product ─────────────────────────────────────────────────────────────
  const productRes = await stripeCall<{ id?: string }>(key, "products", { name })
  if (!productRes.ok || !("id" in productRes.data) || !productRes.data.id) {
    const err = (productRes.data as { error?: { message?: string } }).error?.message ?? "stripe products failed"
    return NextResponse.json({ error: `Stripe products: ${err}` }, { status: 502 })
  }

  // ── Price ───────────────────────────────────────────────────────────────
  const priceRes = await stripeCall<{ id?: string }>(key, "prices", {
    product: productRes.data.id,
    unit_amount: String(amount_cents),
    currency,
  })
  if (!priceRes.ok || !("id" in priceRes.data) || !priceRes.data.id) {
    const err = (priceRes.data as { error?: { message?: string } }).error?.message ?? "stripe prices failed"
    return NextResponse.json({ error: `Stripe prices: ${err}` }, { status: 502 })
  }
  const price_id = priceRes.data.id

  // ── Payment Link ────────────────────────────────────────────────────────
  const linkRes = await stripeCall<{ url?: string }>(key, "payment_links", {
    "line_items[0][price]": price_id,
    "line_items[0][quantity]": "1",
  })
  if (!linkRes.ok || !("url" in linkRes.data) || !linkRes.data.url) {
    const err = (linkRes.data as { error?: { message?: string } }).error?.message ?? "stripe payment_links failed"
    return NextResponse.json({ error: `Stripe payment_links: ${err}` }, { status: 502 })
  }
  const payment_link = linkRes.data.url

  // ── Webhook endpoint (opcional pero on por defecto) ─────────────────────
  let webhook_secret: string | null = null
  if (create_webhook) {
    const whRes = await stripeCall<{ secret?: string }>(key, "webhook_endpoints", {
      url: WEBHOOK_URL,
      "enabled_events[]": "checkout.session.completed",
    })
    if (!whRes.ok || !("secret" in whRes.data) || !whRes.data.secret) {
      // No fatal: devolvemos lo demás creado, marcamos webhook_secret=null y el motivo en el body.
      const err = (whRes.data as { error?: { message?: string } }).error?.message ?? "stripe webhook_endpoints failed"
      console.warn(`[agent/stripe/setup-tripwire] webhook no creado (${err}); resto OK`)
    } else {
      webhook_secret = whRes.data.secret
    }
  }

  console.log(
    `[agent/stripe/setup-tripwire] mode=${mode} env=${envUsed} slug=${slug} price=${price_id}`,
  )

  return NextResponse.json({
    ok: true,
    mode,
    slug,
    price_id,
    payment_link,
    webhook_secret,
    note:
      webhook_secret && mode === "live"
        ? "Acuérdate de actualizar STRIPE_WEBHOOK_SECRET en Production con este valor."
        : webhook_secret
        ? "Acuérdate de actualizar STRIPE_WEBHOOK_SECRET en Preview/Development."
        : null,
  })
}
