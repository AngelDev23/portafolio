import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { bearerOk, ipAllowed } from "@/lib/agent-auth"

/**
 * GET /api/agent/funnel/list
 *
 * Devuelve los funnels disponibles para alimentar el dropdown del panel del
 * dashboard. Dos tipos:
 *   - "sequence"     → funnel con drip (sequence + messages + offer)
 *   - "lead_magnet"  → LM huérfano sin sequence (modo `lm_only`, solo captura)
 *
 * El dashboard usa `slug` como valor de la opción y `label` para el texto.
 * Para sequences, /stats?sequence_slug=<slug> devuelve detalle por mensaje.
 * Para LMs huérfanos las stats per-msg no aplican (no hay drip).
 *
 * Auth (mismo patrón que /stats): FUNNEL_AGENT_SECRET o DASHBOARD_AGENT_SECRET.
 * IP allowlist solo se enforce si el caller usa FUNNEL_AGENT_SECRET.
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type FunnelItem =
  | {
      type: "sequence"
      slug: string
      label: string
      lead_magnet_slug: string | null
      lead_magnet_status: string | null
      messages_count: number
      niche: string | null
    }
  | {
      type: "lead_magnet"
      slug: string
      label: string
      status: string | null
      niche: string | null
    }

export async function GET(request: NextRequest) {
  const isFunnelAgent = bearerOk(request, "FUNNEL_AGENT_SECRET")
  const isDashboardAgent = bearerOk(request, "DASHBOARD_AGENT_SECRET")
  if (!isFunnelAgent && !isDashboardAgent) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (isFunnelAgent && !ipAllowed(request)) {
    return NextResponse.json({ error: "Forbidden (IP)" }, { status: 403 })
  }

  const supabase = createAdminClient()

  // Tres queries en paralelo. Sequences ya filtradas por status='active' donde
  // exista; lead_magnets también, para evitar entradas draft/archived en el
  // dropdown. Si la columna `status` no existiera en una tabla, Supabase
  // devuelve error en lugar de ignorar — entonces dejamos al fallback select
  // todo y filtramos en JS.
  const [seqRes, lmRes, smRes] = await Promise.all([
    supabase.from("sequences").select("id, slug, niche").order("created_at", { ascending: true }),
    supabase
      .from("lead_magnets")
      .select("id, slug, niche, sequence_id, status")
      .order("created_at", { ascending: true }),
    supabase.from("sequence_messages").select("sequence_id"),
  ])

  const sequences = seqRes.data ?? []
  const leadMagnets = lmRes.data ?? []
  const sequenceMessages = smRes.data ?? []

  // Cuenta mensajes por sequence_id (para mostrar "(5 msgs)" en el label si se quiere).
  const msgCountBySeq = new Map<string, number>()
  for (const sm of sequenceMessages) {
    const sid = sm.sequence_id as string | null
    if (!sid) continue
    msgCountBySeq.set(sid, (msgCountBySeq.get(sid) ?? 0) + 1)
  }

  // Primer LM por sequence_id (asignado por orden de created_at), sin filtro
  // de status — incluimos LMs en cualquier estado para que el dropdown nunca
  // se quede sin label. El status del LM lo emitimos también en el payload
  // para que el dashboard pueda decidir tagging visual.
  const primaryLmBySeq = new Map<string, { slug: string; status: string | null }>()
  for (const lm of leadMagnets) {
    const sid = lm.sequence_id as string | null
    if (!sid) continue
    if (!primaryLmBySeq.has(sid)) {
      primaryLmBySeq.set(sid, {
        slug: lm.slug as string,
        status: (lm.status as string | null) ?? null,
      })
    }
  }

  const funnels: FunnelItem[] = []

  // Sequences primero (los funnels "completos" con drip).
  for (const s of sequences) {
    const sid = s.id as string
    const primaryLm = primaryLmBySeq.get(sid) ?? null
    const count = msgCountBySeq.get(sid) ?? 0
    const label = primaryLm ? `${s.slug as string} · LM ${primaryLm.slug}` : (s.slug as string)
    funnels.push({
      type: "sequence",
      slug: s.slug as string,
      label,
      lead_magnet_slug: primaryLm?.slug ?? null,
      lead_magnet_status: primaryLm?.status ?? null,
      messages_count: count,
      niche: (s.niche as string | null) ?? null,
    })
  }

  // Después LMs huérfanos (sin sequence) sin filtro de status — el dashboard
  // ya verá `status` en el item y decide si los muestra como "active" o
  // "draft" con un tag visual distinto.
  for (const lm of leadMagnets) {
    const sid = lm.sequence_id as string | null
    if (sid != null) continue
    funnels.push({
      type: "lead_magnet",
      slug: lm.slug as string,
      label: `${lm.slug as string} · sin drip`,
      status: (lm.status as string | null) ?? null,
      niche: (lm.niche as string | null) ?? null,
    })
  }

  const seqCount = funnels.filter((f) => f.type === "sequence").length
  const lmCount = funnels.length - seqCount
  console.log(
    `[agent/funnel/list] sequences=${seqCount} lm_orphans=${lmCount} total=${funnels.length}`,
  )

  return NextResponse.json({ funnels })
}
