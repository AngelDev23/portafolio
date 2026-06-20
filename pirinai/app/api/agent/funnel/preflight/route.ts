import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { guardAgent } from "@/lib/agent-auth"

/**
 * Preflight para una entrada de funnel antes de cargarla. Convierte los
 * SELECT del §6.1 del spec en una respuesta JSON estructurada que el agente
 * usa para decidir si abortar/avisar.
 *
 * Body JSON:
 *   {
 *     sequence_slug, offer_slug, lead_magnet_slug,
 *     keyword, payload, next_offer_slug,
 *     tool_slug?    // opcional
 *   }
 *
 * Devuelve siempre 200 con flags. El agente decide qué hacer.
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const PAYLOAD_RE = /^[a-zA-Z0-9_-]{1,64}$/

type Body = {
  sequence_slug?: string
  offer_slug?: string
  lead_magnet_slug?: string
  keyword?: string
  payload?: string
  next_offer_slug?: string
  tool_slug?: string | null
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

  const supabase = createAdminClient()
  const result: Record<string, unknown> = {}

  // Colisiones por slug existente (lead_magnet / offer / sequence).
  const [lmExisting, offExisting, seqExisting] = await Promise.all([
    body.lead_magnet_slug
      ? supabase.from("lead_magnets").select("slug").eq("slug", body.lead_magnet_slug).maybeSingle()
      : Promise.resolve({ data: null }),
    body.offer_slug
      ? supabase.from("offers").select("slug, tier, status").eq("slug", body.offer_slug).maybeSingle()
      : Promise.resolve({ data: null }),
    body.sequence_slug
      ? supabase.from("sequences").select("slug").eq("slug", body.sequence_slug).maybeSingle()
      : Promise.resolve({ data: null }),
  ])
  result.collisions = {
    lead_magnet: !!lmExisting.data,
    offer: !!offExisting.data,
    sequence: !!seqExisting.data,
    note:
      lmExisting.data || offExisting.data || seqExisting.data
        ? "Existen registros con esos slugs: el load-entry hará upsert (sobreescribirá)."
        : "Sin colisiones; será creación nueva.",
  }

  // next_offer debe existir y ser course activo. Devolvemos también el id
  // para que el agente lo capture sin tener que consultarlo de nuevo.
  if (body.next_offer_slug) {
    const { data: next } = await supabase
      .from("offers")
      .select("id, tier, status")
      .eq("slug", body.next_offer_slug)
      .maybeSingle()
    const row = next as { id?: string; tier?: string; status?: string } | null
    result.next_offer = row
      ? {
          exists: true,
          id: row.id ?? null,
          tier: row.tier ?? null,
          status: row.status ?? null,
          valid: row.tier === "course" && row.status === "active",
        }
      : { exists: false, valid: false }
  } else {
    result.next_offer = { exists: false, valid: false, note: "next_offer_slug no provisto" }
  }

  // tool_slug (si se pasa) debe existir en academy_tools.
  if (body.tool_slug) {
    const { data: t } = await supabase
      .from("academy_tools")
      .select("slug, status")
      .eq("slug", body.tool_slug)
      .maybeSingle()
    result.tool = t ? { exists: true, status: (t as { status?: string }).status } : { exists: false }
  }

  // Keyword única (otro slug no puede tener la misma keyword).
  if (body.keyword) {
    const { data: kw } = await supabase
      .from("lead_magnets")
      .select("slug")
      .ilike("keyword", body.keyword)
      .neq("slug", body.lead_magnet_slug ?? "")
      .limit(1)
      .maybeSingle()
    result.keyword_conflict = kw ? { conflict: true, with_slug: (kw as { slug?: string }).slug } : { conflict: false }
  }

  // Payload válido regex.
  if (body.payload) {
    result.payload = { valid: PAYLOAD_RE.test(body.payload), regex: PAYLOAD_RE.source }
  }

  // Si se pasa offer_slug existente, devolver su nicho para que el agente
  // pueda comparar con el del lead_magnet y detectar mismatch antes de cargar.
  if (body.offer_slug) {
    const { data: existingOffer } = await supabase
      .from("offers")
      .select("slug, tier, status, niche")
      .eq("slug", body.offer_slug)
      .maybeSingle()
    if (existingOffer) {
      result.existing_offer = existingOffer
    }
  }

  console.log(
    `[agent/funnel/preflight] lm=${body.lead_magnet_slug ?? "-"} offer=${body.offer_slug ?? "-"} seq=${body.sequence_slug ?? "-"} kw=${body.keyword ?? "-"} next=${body.next_offer_slug ?? "-"}`,
  )
  return NextResponse.json({ ok: true, ...result })
}
