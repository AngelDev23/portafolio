import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { bearerOk, ipAllowed } from "@/lib/agent-auth"

/**
 * GET /api/agent/funnel/stats?sequence_slug=<slug>&window_days=<N>
 *
 * Stats agregadas del funnel para el panel del dashboard (P9/E8). Llamado por
 * funnelmaster vía el hub, O por el proxy del dashboard.
 *
 * Auth: Bearer con CUALQUIERA de estos dos secrets:
 *   - FUNNEL_AGENT_SECRET    (full hub, ya con poderes de write en otros eps)
 *   - DASHBOARD_AGENT_SECRET (read-only — solo para este endpoint /stats)
 *
 * El secret de dashboard se introdujo para que el panel del dashboard del
 * jefe pueda leer stats sin tener acceso al secret completo del hub. Menor
 * privilegio. Si en el futuro hay más endpoints de solo lectura, este
 * mismo secret los cubrirá.
 *
 * IP allowlist (`AGENT_ALLOWED_IPS`): se enforce **solo** si el caller llega
 * con `FUNNEL_AGENT_SECRET` (el secret de write — Anna). El secret read-only
 * del dashboard bypaseaa la IP check porque el panel se llama desde el Mac
 * del jefe, cuya IP pública es móvil (WiFi cambiante, móvil, etc.) — mantener
 * una allowlist al día sería frágil y los datos son ya visibles para el jefe
 * en su propio panel. Defensa por secret es suficiente para read-only.
 *
 * Métricas honestas:
 *  - `sent`     = el cron entregó el msg (funnel_events 'message_sent').
 *                 NO es "leído". Telegram no expone read receipts a bots.
 *  - `engaged`  = leads que pulsaron algún botón callback del msg (proxy de
 *                 "leído + relevante"). El único proxy fiable hoy.
 *  - `buttons[].clicks` = clicks reales (callback_query). Solo para botones
 *                 con `callback_data` (teleport, qualification, etc.).
 *  - `buttons[].clicks_proxy` = botones URL externos no son observables;
 *                 estimación vía compras atribuidas. Subestimación.
 *  - `open_text_replies` = texto libre del lead mid-funnel. No se loggea
 *                 hoy como evento → null. Se podrá habilitar logueando un
 *                 funnel_event en el handler del bot. Por ahora null.
 *  - `handoffs.completed` = filas en `public.handoffs` (lead mandó datos).
 *                 `total_offered` no se loggea hoy → null.
 *
 * El cron mueve data cada 15 min: hacer polling más fino que eso es waste.
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type CallbackButton = { text: string; callback_data: string; clicks: number; ctr_pct: number | null }
type UrlButton = { text: string; url: string; clicks_proxy: number | null }
type MessageRow = {
  step_order: number
  sent: number
  engaged: number
  retention_from_prev_pct: number | null
  buttons: Array<CallbackButton | UrlButton>
  open_text_replies: number | null
}

export async function GET(request: NextRequest) {
  // Auth inline: aceptamos cualquiera de los dos secrets. IP allowlist solo
  // se enforce si llega con el secret write-capable (FUNNEL_AGENT_SECRET).
  // Read-only desde el panel del jefe pasa sin importar la IP.
  const isFunnelAgent = bearerOk(request, "FUNNEL_AGENT_SECRET")
  const isDashboardAgent = bearerOk(request, "DASHBOARD_AGENT_SECRET")
  if (!isFunnelAgent && !isDashboardAgent) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (isFunnelAgent && !ipAllowed(request)) {
    return NextResponse.json({ error: "Forbidden (IP)" }, { status: 403 })
  }

  const url = new URL(request.url)
  const sequenceSlugIn = url.searchParams.get("sequence_slug")?.trim() || null
  const windowDaysRaw = Number.parseInt(url.searchParams.get("window_days") ?? "30", 10)
  const windowDays = Number.isFinite(windowDaysRaw) ? Math.max(1, Math.min(365, windowDaysRaw)) : 30
  const sinceIso = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000).toISOString()

  const supabase = createAdminClient()

  // ── 1. Sequence (si se pidió slug) ────────────────────────────────────
  let sequenceId: string | null = null
  let sequenceSlug: string | null = null
  if (sequenceSlugIn) {
    const { data: seq } = await supabase
      .from("sequences")
      .select("id, slug")
      .eq("slug", sequenceSlugIn)
      .maybeSingle()
    if (!seq) {
      return NextResponse.json({ error: "sequence_slug not found" }, { status: 404 })
    }
    sequenceId = seq.id as string
    sequenceSlug = seq.slug as string
  }

  // ── 2. Lead magnets del scope ─────────────────────────────────────────
  type LmRow = { id: string; slug: string }
  let lmRows: LmRow[] = []
  {
    const q = supabase.from("lead_magnets").select("id, slug")
    const { data } = sequenceId
      ? await q.eq("sequence_id", sequenceId)
      : await q
    lmRows = (data ?? []) as LmRow[]
  }
  const lmIds = lmRows.map((r) => r.id)
  const primaryLmSlug = lmRows[0]?.slug ?? null

  // ── 3. Capturas (leads del scope dentro de la ventana) ────────────────
  let capturesRows: { id: string; created_at: string }[] = []
  if (lmIds.length) {
    const { data } = await supabase
      .from("leads")
      .select("id, created_at")
      .in("source_lead_magnet_id", lmIds)
      .gte("created_at", sinceIso)
      .order("created_at", { ascending: true })
    capturesRows = (data ?? []) as typeof capturesRows
  }

  const capturesTotal = capturesRows.length
  const byDay = new Map<string, number>()
  for (const r of capturesRows) {
    const d = r.created_at.slice(0, 10)
    byDay.set(d, (byDay.get(d) ?? 0) + 1)
  }
  const capturesByDay = Array.from(byDay.entries())
    .map(([date, n]) => ({ date, n }))
    .sort((a, b) => (a.date < b.date ? -1 : 1))

  // Para los eventos también necesitamos TODOS los leads históricos del scope
  // (no solo los capturados dentro de la ventana), porque un lead capturado
  // hace 60 días puede tener eventos dentro de los últimos `windowDays`.
  let scopedLeadIds: string[] = []
  if (lmIds.length) {
    const { data } = await supabase
      .from("leads")
      .select("id")
      .in("source_lead_magnet_id", lmIds)
    scopedLeadIds = (data ?? []).map((r) => r.id as string)
  }

  // ── 4. Eventos del scope dentro de la ventana ─────────────────────────
  type EvRow = {
    type: string
    lead_id: string | null
    metadata: Record<string, unknown> | null
  }
  let events: EvRow[] = []
  if (scopedLeadIds.length) {
    const { data } = await supabase
      .from("funnel_events")
      .select("type, lead_id, metadata")
      .in("lead_id", scopedLeadIds)
      .gte("created_at", sinceIso)
    events = (data ?? []) as EvRow[]
  }

  const stepFrom = (m: Record<string, unknown> | null): number | null => {
    const v = m?.step
    if (typeof v === "number") return v
    if (typeof v === "string") {
      const n = Number.parseInt(v, 10)
      return Number.isFinite(n) ? n : null
    }
    return null
  }
  const fromStep = (m: Record<string, unknown> | null): number | null => {
    const v = m?.from_step
    if (typeof v === "number") return v
    if (typeof v === "string") {
      const n = Number.parseInt(v, 10)
      return Number.isFinite(n) ? n : null
    }
    return null
  }
  const targetStep = (m: Record<string, unknown> | null): number | null => {
    const v = m?.target_step
    if (typeof v === "number") return v
    if (typeof v === "string") {
      const n = Number.parseInt(v, 10)
      return Number.isFinite(n) ? n : null
    }
    return null
  }

  const sentEvents = events.filter((e) => e.type === "message_sent")
  const clickEvents = events.filter((e) => e.type === "click")

  // ── 5. Mensajes del sequence (si pedido) ──────────────────────────────
  type SmRow = { step_order: number; buttons: unknown }
  let smRows: SmRow[] = []
  if (sequenceId) {
    const { data } = await supabase
      .from("sequence_messages")
      .select("step_order, buttons")
      .eq("sequence_id", sequenceId)
      .order("step_order", { ascending: true })
    smRows = (data ?? []) as SmRow[]
  }

  const messages: MessageRow[] = smRows.map((m) => {
    const step = m.step_order
    const sentLeadIds = new Set(
      sentEvents.filter((e) => stepFrom(e.metadata) === step).map((e) => e.lead_id),
    )
    const sentCount = Array.from(sentLeadIds).filter((x): x is string => !!x).length

    // engaged = leads que pulsaron CUALQUIER callback estando en este step.
    // Usamos `from_step` del metadata del click (lo logguea el teleport handler).
    const engagedLeadIds = new Set(
      clickEvents.filter((e) => fromStep(e.metadata) === step).map((e) => e.lead_id),
    )
    const engagedCount = Array.from(engagedLeadIds).filter((x): x is string => !!x).length

    // Botones del msg → contar clicks por callback_data o estimar vía purchases.
    const rawButtons = parseButtons(m.buttons)
    const buttons: MessageRow["buttons"] = rawButtons.map((b) => {
      if ("callback_data" in b && b.callback_data) {
        // Match: el teleport handler guarda kind='teleport' + target_step.
        // Reconstruimos "teleport:<n>" y comparamos.
        const teleportTarget = b.callback_data.startsWith("teleport:")
          ? Number.parseInt(b.callback_data.slice("teleport:".length), 10)
          : null

        const matching = clickEvents.filter((e) => {
          const md = e.metadata ?? {}
          if (md.kind === "teleport" || md.kind === "teleport_stale") {
            return teleportTarget !== null && targetStep(md) === teleportTarget
          }
          // Otros tipos de callback se logguean (si se hacen) con su data.
          const cb = md.callback_data
          return typeof cb === "string" && cb === b.callback_data
        })
        const clicks = new Set(matching.map((e) => e.lead_id).filter((x): x is string => !!x)).size
        const ctr = sentCount > 0 ? Math.round((1000 * clicks) / sentCount) / 10 : null
        return { text: b.text, callback_data: b.callback_data, clicks, ctr_pct: ctr }
      }
      // URL button: clicks_proxy se rellena más abajo a partir de purchases.
      return { text: b.text, url: (b as { url: string }).url, clicks_proxy: null }
    })

    return {
      step_order: step,
      sent: sentCount,
      engaged: engagedCount,
      retention_from_prev_pct: null, // se rellena en el bucle de abajo
      buttons,
      open_text_replies: null, // no se loggea hoy como evento
    }
  })

  // retention_from_prev_pct = % del paso anterior que también recibió ESTE
  // paso. Para msg 1, "anterior" es captures_total (cuántos de los capturados
  // han llegado a msg 1 — debería tender al 100% una vez los delays pasan).
  // Para msg N>1, es sent[N] / sent[N-1].
  {
    let prevSent = capturesTotal
    for (const m of messages) {
      m.retention_from_prev_pct =
        prevSent > 0 ? Math.round((1000 * m.sent) / prevSent) / 10 : null
      prevSent = m.sent
    }
  }

  // ── 6. Handoffs del scope ─────────────────────────────────────────────
  let handoffsCompleted = 0
  if (scopedLeadIds.length) {
    const { data } = await supabase
      .from("handoffs")
      .select("id, status")
      .in("lead_id", scopedLeadIds)
      .gte("created_at", sinceIso)
    handoffsCompleted = (data ?? []).length
  }

  // ── 7. Compras del scope ──────────────────────────────────────────────
  let purchaseTotal = 0
  let purchaseRevenueCents = 0
  if (scopedLeadIds.length) {
    const { data } = await supabase
      .from("funnel_purchases")
      .select("id, amount_cents, status")
      .in("lead_id", scopedLeadIds)
      .gte("created_at", sinceIso)
    const paid = (data ?? []).filter((r) => r.status === "paid")
    purchaseTotal = paid.length
    purchaseRevenueCents = paid.reduce((s, r) => s + ((r.amount_cents as number | null) ?? 0), 0)
  }

  // conversion vs leads que recibieron msg 3 (presentación del tripwire).
  // Útil para medir el msg de pitch en aislado, sin ruido del drop-off previo.
  const msg3SentCount = new Set(
    sentEvents.filter((e) => stepFrom(e.metadata) === 3).map((e) => e.lead_id),
  ).size
  const conversionVsMsg3 =
    msg3SentCount > 0 ? Math.round((1000 * purchaseTotal) / msg3SentCount) / 10 : null

  // conversion vs capturas (LM → tripwire). El "número que de verdad importa"
  // del jefe: de cada 100 leads que entran por el lead magnet, cuántos
  // terminan comprando el tripwire. Refleja la salud del funnel entero
  // (captura + drip + pitch + checkout), no solo el pitch en aislado.
  const conversionVsCaptures =
    capturesTotal > 0 ? Math.round((1000 * purchaseTotal) / capturesTotal) / 10 : null

  // LTV €/captura: cuánto vale en € cada lead capturado por este funnel.
  // Métrica top para comparar ROI entre funnels (¿el funnel inmo da más por
  // lead que el creator-ia?). 2 decimales porque a este volumen los números
  // son pequeños y los redondeos a 1 decimal pierden info.
  const ltvEurPerCapture =
    capturesTotal > 0
      ? Math.round(((purchaseRevenueCents / 100) / capturesTotal) * 100) / 100
      : null

  // % de capturas que llegan al msg 3 (presentación del tripwire). Mide la
  // salud del drip antes del pitch: si captures=100 pero solo 10 ven el msg 3,
  // el drip se está cayendo en msgs 1-2 (delays muy largos, copy flojo, opt-out).
  // Solo aplica si el funnel tiene un msg 3.
  const msg3Row = messages.find((m) => m.step_order === 3)
  const pitchReachPct =
    msg3Row && capturesTotal > 0
      ? Math.round((1000 * msg3Row.sent) / capturesTotal) / 10
      : null

  // Tiempo medio entre captura y compra. Útil para tunear delays: si la media
  // es 7h, los delays del drip de 24h+ son tope conservadores. Si es 5 días,
  // necesitas más mensajes intermedios. Solo calcula si hay >=1 compra.
  let avgTimeToPurchaseHours: number | null = null
  if (purchaseTotal > 0 && scopedLeadIds.length > 0) {
    const { data: paidPurchases } = await supabase
      .from("funnel_purchases")
      .select("lead_id, created_at")
      .in("lead_id", scopedLeadIds)
      .eq("status", "paid")
      .gte("created_at", sinceIso)
    const paidRows = paidPurchases ?? []
    const paidLeadIds = paidRows.map((p) => p.lead_id as string | null).filter((x): x is string => !!x)
    if (paidLeadIds.length > 0) {
      const { data: paidLeads } = await supabase
        .from("leads")
        .select("id, created_at")
        .in("id", paidLeadIds)
      const leadCreatedById = new Map<string, string>()
      for (const l of paidLeads ?? []) {
        leadCreatedById.set(l.id as string, l.created_at as string)
      }
      const deltasMs: number[] = []
      for (const p of paidRows) {
        const leadCreated = leadCreatedById.get(p.lead_id as string)
        if (!leadCreated) continue
        const ms = new Date(p.created_at as string).getTime() - new Date(leadCreated).getTime()
        if (ms > 0) deltasMs.push(ms)
      }
      if (deltasMs.length > 0) {
        const avgMs = deltasMs.reduce((s, d) => s + d, 0) / deltasMs.length
        avgTimeToPurchaseHours = Math.round((avgMs / (1000 * 60 * 60)) * 10) / 10
      }
    }
  }

  // Rellena `clicks_proxy` de los botones URL con purchaseTotal (estimación
  // tosca; el dashboard debe mostrarlo etiquetado como aproximación).
  for (const m of messages) {
    for (const b of m.buttons) {
      if ("url" in b && b.clicks_proxy === null) {
        b.clicks_proxy = purchaseTotal
      }
    }
  }

  // ── 8. Engagement rate global ─────────────────────────────────────────
  const totalSent = messages.reduce((s, m) => s + m.sent, 0)
  const totalEngaged = messages.reduce((s, m) => s + m.engaged, 0)
  const engagementRate = totalSent > 0 ? Math.round((1000 * totalEngaged) / totalSent) / 10 : 0

  console.log(
    `[agent/funnel/stats] seq=${sequenceSlug ?? "-"} window=${windowDays}d captures=${capturesTotal} engaged_pct=${engagementRate} purchases=${purchaseTotal} handoffs=${handoffsCompleted}`,
  )

  return NextResponse.json({
    window_days: windowDays,
    scope: { sequence_slug: sequenceSlug },
    lead_magnet: {
      slug: primaryLmSlug,
      captures_total: capturesTotal,
      captures_by_day: capturesByDay,
    },
    messages,
    handoffs: {
      total_offered: null, // no se loggea hoy. Habilitar logueando funnel_event al disparar el handoff prompt.
      completed: handoffsCompleted,
      cancel_rate_pct: null, // no derivable sin total_offered
    },
    funnel_health: {
      pitch_reach_pct: pitchReachPct,
    },
    purchases: {
      total: purchaseTotal,
      revenue_eur: Math.round(purchaseRevenueCents / 100),
      conversion_vs_msg3_pct: conversionVsMsg3,
      conversion_vs_captures_pct: conversionVsCaptures,
      ltv_eur_per_capture: ltvEurPerCapture,
      avg_time_to_purchase_hours: avgTimeToPurchaseHours,
    },
    engagement_rate_pct: engagementRate,
  })
}

/**
 * `sequence_messages.buttons` es jsonb con dos formatos legacy posibles:
 *  - array plano de objetos: `[{text, url}, {text, callback_data}, …]`
 *  - array de arrays (filas): `[[{text, url}], [{text, callback_data}]]`
 * Aplanamos a array plano de objetos. Si el campo está vacío o malformado, [].
 */
function parseButtons(
  raw: unknown,
): Array<{ text: string; url: string } | { text: string; callback_data: string }> {
  if (!Array.isArray(raw)) return []
  const out: Array<{ text: string; url: string } | { text: string; callback_data: string }> = []
  for (const entry of raw) {
    if (Array.isArray(entry)) {
      for (const inner of entry) {
        if (isBtn(inner)) out.push(inner)
      }
    } else if (isBtn(entry)) {
      out.push(entry)
    }
  }
  return out
}

function isBtn(
  x: unknown,
): x is { text: string; url: string } | { text: string; callback_data: string } {
  if (typeof x !== "object" || x === null) return false
  const o = x as Record<string, unknown>
  if (typeof o.text !== "string") return false
  return typeof o.url === "string" || typeof o.callback_data === "string"
}
