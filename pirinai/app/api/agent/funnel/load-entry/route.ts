import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { guardAgent } from "@/lib/agent-auth"

/**
 * Carga en Supabase una "Entrada de Funnel" — flexible en 3 modos según qué
 * traiga el body. Toda escritura es idempotente (upsert / delete-then-insert).
 *
 *   ── Modo "lm_only" ────────────────────────────────────────────────────
 *   Solo lead magnet (recurso gratis sin tripwire ni drip). Captura pura.
 *   Body: { mode?: "lm_only", lead_magnet: {...} }
 *
 *   ── Modo "existing_tripwire" ──────────────────────────────────────────
 *   Lead magnet NUEVO apuntando a un tripwire+drip que YA existe (N:1).
 *   Body: { mode?: "existing_tripwire", use_existing_offer_slug: string,
 *           lead_magnet: {...} }
 *
 *   ── Modo "full" ───────────────────────────────────────────────────────
 *   Crea sequence + messages + offer (tripwire NUEVO) + lead_magnet.
 *   Body: { mode?: "full", sequence, messages, offer, lead_magnet }
 *   - offer.next_offer_slug es OPCIONAL: si se omite, tripwire queda sin
 *     ascensión a curso (huérfano). El motor lo gestiona con msg de canal.
 *
 * El modo se infiere si no se especifica:
 *   - Sin offer/sequence → lm_only
 *   - Con use_existing_offer_slug → existing_tripwire
 *   - Con sequence + messages + offer → full
 *
 * Validación cruzada: si lead_magnet.niche !== offer.niche (o sequence.niche)
 * → warning incluido en la respuesta (NO aborta). El agente decide avisar al
 * humano por Telegram.
 *
 * Saca SUPABASE_SECRET_KEY del agente. Solo FUNNEL_AGENT_SECRET viaja.
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SLUG_RE = /^[a-z0-9-]{2,64}$/
const PAYLOAD_RE = /^[a-zA-Z0-9_-]{1,64}$/
const FORMATS = ["prompt", "workflow", "pdf", "template", "video", "link", "other"] as const
const CURRENCIES = new Set(["eur", "usd"])
type Format = (typeof FORMATS)[number]

type Btn = { text: string; url: string }
type Msg = { step_order: number; delay_minutes: number; body: string; buttons?: Btn[] | null }

type LeadMagnetIn = {
  slug?: string
  title?: string
  niche?: string
  format?: string
  description?: string
  asset_url?: string | null
  payload?: string
  keyword?: string
  tool_slug?: string | null
}
type OfferIn = {
  slug?: string
  name?: string
  niche?: string
  price_cents?: number
  currency?: string
  stripe_price_id?: string
  checkout_url?: string
  next_offer_slug?: string | null
  tool_slug?: string | null
  deliverable_url?: string | null
}
type SequenceIn = { slug?: string; name?: string; niche?: string }

type Mode = "lm_only" | "existing_tripwire" | "full"
type Body = {
  mode?: string
  sequence?: SequenceIn
  messages?: Msg[]
  offer?: OfferIn
  use_existing_offer_slug?: string
  lead_magnet?: LeadMagnetIn
}

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status })
}

function inferMode(b: Body): Mode {
  if (typeof b.mode === "string" && ["lm_only", "existing_tripwire", "full"].includes(b.mode)) {
    return b.mode as Mode
  }
  if (typeof b.use_existing_offer_slug === "string" && b.use_existing_offer_slug.length > 0) {
    return "existing_tripwire"
  }
  if (b.sequence && b.messages && b.offer) return "full"
  return "lm_only"
}

function validateLeadMagnet(lm: LeadMagnetIn | undefined): string | null {
  if (!lm) return "lead_magnet requerido"
  if (!SLUG_RE.test(lm.slug ?? "")) return "lead_magnet.slug inválido"
  if (!lm.title) return "lead_magnet.title requerido"
  if (!lm.niche) return "lead_magnet.niche requerido"
  if (!lm.format || !(FORMATS as readonly string[]).includes(lm.format)) return "lead_magnet.format no permitido"
  if (!lm.description) return "lead_magnet.description requerido"
  if (!lm.payload || !PAYLOAD_RE.test(lm.payload)) return "lead_magnet.payload inválido"
  if (!lm.keyword) return "lead_magnet.keyword requerido"
  if (lm.asset_url && !lm.asset_url.startsWith("https://")) return "lead_magnet.asset_url debe ser https"
  return null
}

export async function POST(request: NextRequest) {
  const guard = guardAgent(request, "FUNNEL_AGENT_SECRET")
  if (guard) return guard

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return bad("Body JSON inválido")
  }

  const mode = inferMode(body)
  const lm = body.lead_magnet

  // Validación del lead_magnet (común a los 3 modos).
  const lmErr = validateLeadMagnet(lm)
  if (lmErr) return bad(lmErr)

  const supabase = createAdminClient()
  const warnings: string[] = []
  let sequence_id: string | null = null
  let offer_id: string | null = null
  let next_offer_id: string | null = null
  let messages_inserted = 0

  // ── Resolución del tripwire según modo ─────────────────────────────────
  if (mode === "existing_tripwire") {
    const slug = body.use_existing_offer_slug
    if (!slug || !SLUG_RE.test(slug)) return bad("use_existing_offer_slug inválido", 422)
    const { data: existing } = await supabase
      .from("offers")
      .select("id, slug, tier, status, niche, sequence_id")
      .eq("slug", slug)
      .maybeSingle()
    if (!existing) return bad(`offer '${slug}' no existe`, 422)
    const row = existing as { id: string; tier?: string; status?: string; niche?: string; sequence_id?: string | null }
    if (row.tier !== "tripwire") return bad(`offer '${slug}' debe ser tier='tripwire' (actual: ${row.tier})`, 422)
    if (row.status !== "active") return bad(`offer '${slug}' debe estar active (actual: ${row.status})`, 422)
    offer_id = row.id
    sequence_id = row.sequence_id ?? null
    if (lm && row.niche && lm.niche !== row.niche) {
      warnings.push(`niche_mismatch: lead_magnet.niche='${lm.niche}' vs offer.niche='${row.niche}'`)
    }
  }

  if (mode === "full") {
    const seq = body.sequence
    const msgs = body.messages
    const off = body.offer
    if (!seq || !SLUG_RE.test(seq.slug ?? "")) return bad("sequence.slug inválido")
    if (!seq.name) return bad("sequence.name requerido")
    if (!seq.niche) return bad("sequence.niche requerido")

    if (!Array.isArray(msgs) || msgs.length === 0) return bad("messages requerido (≥1)")
    for (const m of msgs) {
      if (!Number.isInteger(m.step_order) || m.step_order < 1) return bad("messages[*].step_order inválido")
      if (!Number.isInteger(m.delay_minutes) || m.delay_minutes < 0) return bad("messages[*].delay_minutes inválido")
      if (typeof m.body !== "string" || m.body.length === 0) return bad("messages[*].body requerido")
      if (m.buttons && (!Array.isArray(m.buttons) || m.buttons.some((b) => typeof b.text !== "string" || typeof b.url !== "string"))) {
        return bad("messages[*].buttons mal formados")
      }
    }
    const steps = msgs.map((m) => m.step_order).sort((a, b) => a - b)
    if (new Set(steps).size !== steps.length || steps[0] !== 1 || steps[steps.length - 1] !== steps.length) {
      return bad("messages.step_order debe ser 1..n contiguo y único")
    }

    if (!off || !SLUG_RE.test(off.slug ?? "")) return bad("offer.slug inválido")
    if (!off.name) return bad("offer.name requerido")
    if (!off.niche) return bad("offer.niche requerido")
    if (!Number.isInteger(off.price_cents) || (off.price_cents as number) < 100) return bad("offer.price_cents debe ser entero ≥100")
    if (!off.currency || !CURRENCIES.has(off.currency)) return bad("offer.currency no permitida")
    if (!off.stripe_price_id || !off.stripe_price_id.startsWith("price_")) return bad("offer.stripe_price_id inválido")
    if (!off.checkout_url || !off.checkout_url.startsWith("https://")) return bad("offer.checkout_url inválido")
    if (off.deliverable_url && !off.deliverable_url.startsWith("https://")) return bad("offer.deliverable_url debe ser https")

    // next_offer_slug es OPCIONAL en modo full (puede crear tripwire huérfano).
    let nextOfferRow: { id: string; tier?: string; status?: string } | null = null
    if (off.next_offer_slug) {
      if (!SLUG_RE.test(off.next_offer_slug)) return bad("offer.next_offer_slug inválido")
      const { data: row } = await supabase
        .from("offers")
        .select("id, tier, status")
        .eq("slug", off.next_offer_slug)
        .maybeSingle()
      if (!row) return bad(`next_offer_slug '${off.next_offer_slug}' no existe`, 422)
      const r = row as { id: string; tier?: string; status?: string }
      if (r.tier !== "course") return bad(`next_offer_slug debe ser tier='course' (actual: ${r.tier})`, 422)
      if (r.status !== "active") return bad(`next_offer_slug debe estar active (actual: ${r.status})`, 422)
      nextOfferRow = r
      next_offer_id = r.id
    } else {
      warnings.push("tripwire_sin_ascension: offer.next_offer_slug omitido — el comprador no asciende a curso.")
    }

    // Coherencia de nicho (no aborta).
    if (lm && lm.niche !== off.niche) warnings.push(`niche_mismatch: lead_magnet.niche='${lm.niche}' vs offer.niche='${off.niche}'`)
    if (lm && lm.niche !== seq.niche) warnings.push(`niche_mismatch: lead_magnet.niche='${lm.niche}' vs sequence.niche='${seq.niche}'`)

    // ── 1. Sequence ──────────────────────────────────────────────────────
    const { data: seqRow, error: seqErr } = await supabase
      .from("sequences")
      .upsert({ slug: seq.slug, name: seq.name, niche: seq.niche }, { onConflict: "slug" })
      .select("id")
      .single()
    if (seqErr || !seqRow) return NextResponse.json({ error: `sequences upsert: ${seqErr?.message ?? "no row"}` }, { status: 500 })
    sequence_id = seqRow.id as string

    // ── 2. Sequence messages ─────────────────────────────────────────────
    const { error: delErr } = await supabase.from("sequence_messages").delete().eq("sequence_id", sequence_id)
    if (delErr) return NextResponse.json({ error: `sequence_messages delete: ${delErr.message}` }, { status: 500 })

    const insertMsgs = msgs.map((m) => ({
      sequence_id,
      step_order: m.step_order,
      delay_minutes: m.delay_minutes,
      body: m.body,
      buttons: m.buttons ?? null,
    }))
    const { error: msgsErr } = await supabase.from("sequence_messages").insert(insertMsgs)
    if (msgsErr) return NextResponse.json({ error: `sequence_messages insert: ${msgsErr.message}` }, { status: 500 })
    messages_inserted = msgs.length

    // ── 3. Offer (tripwire) ──────────────────────────────────────────────
    const { error: offErr } = await supabase.from("offers").upsert(
      {
        slug: off.slug,
        name: off.name,
        tier: "tripwire",
        niche: off.niche,
        price_cents: off.price_cents,
        currency: off.currency,
        stripe_price_id: off.stripe_price_id,
        checkout_url: off.checkout_url,
        status: "active",
        sequence_id,
        next_offer_id: nextOfferRow?.id ?? null,
        tool_slug: off.tool_slug ?? null,
        deliverable_url: off.deliverable_url ?? null,
      },
      { onConflict: "slug" },
    )
    if (offErr) return NextResponse.json({ error: `offers upsert: ${offErr.message}` }, { status: 500 })

    const { data: offRow } = await supabase.from("offers").select("id").eq("slug", off.slug).maybeSingle()
    offer_id = (offRow as { id?: string } | null)?.id ?? null
    if (!offer_id) return NextResponse.json({ error: "offer no encontrada tras upsert" }, { status: 500 })
  }

  // ── Colisión de keyword (común a los 3 modos: el LM siempre existe) ────
  if (lm) {
    const { data: kwClash } = await supabase
      .from("lead_magnets")
      .select("slug")
      .ilike("keyword", lm.keyword as string)
      .neq("slug", lm.slug as string)
      .limit(1)
      .maybeSingle()
    if (kwClash) {
      return NextResponse.json(
        { error: `keyword '${lm.keyword}' ya usada por lead_magnet '${(kwClash as { slug?: string }).slug}'` },
        { status: 422 },
      )
    }
  }

  // ── 4. Lead magnet (común a los 3 modos) ───────────────────────────────
  if (!lm) return bad("lead_magnet requerido")
  const { error: lmErr2 } = await supabase.from("lead_magnets").upsert(
    {
      slug: lm.slug,
      title: lm.title,
      niche: lm.niche,
      format: lm.format as Format,
      description: lm.description,
      asset_url: lm.asset_url ?? null,
      payload: lm.payload,
      keyword: lm.keyword,
      offer_id, // null en lm_only; resuelto en otros modos
      sequence_id, // null en lm_only; del offer existente o nuevo
      tool_slug: lm.tool_slug ?? null,
      status: "published",
    },
    { onConflict: "slug" },
  )
  if (lmErr2) return NextResponse.json({ error: `lead_magnets upsert: ${lmErr2.message}` }, { status: 500 })

  console.log(
    `[agent/funnel/load-entry] mode=${mode} lm=${lm.slug} offer=${offer_id ?? "-"} seq=${sequence_id ?? "-"} msgs=${messages_inserted} warnings=${warnings.length}`,
  )

  return NextResponse.json({
    ok: true,
    mode,
    lead_magnet_slug: lm.slug,
    offer_id,
    sequence_id,
    next_offer_id,
    messages_inserted,
    warnings,
  })
}
