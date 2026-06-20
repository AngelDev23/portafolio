import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  answerCallbackQuery,
  getChannelInviteUrl,
  sendMessage,
  type InlineButton,
} from "@/lib/telegram"
import { enrollInSequence } from "@/lib/funnel"
import { constantTimeEqual } from "@/lib/agent-auth"
import { alertOps } from "@/lib/alert"
import {
  awaitingQualificationValue,
  awarenessFromAssumed,
  decodeQualCallback,
  defaultVariantFor,
  encodeQualCallback,
  parseAssets,
  parseAwaitingQualification,
  parseQualification,
  selectAssetUrl,
  variantCount,
  type AwarenessLevel,
  type QualificationConfig,
} from "@/lib/funnel-qualification"

// Webhook del bot de Telegram. Telegram manda POST con cada update.
// Verificamos la cabecera secreta, capturamos el lead, entregamos el recurso
// y arrancamos la secuencia de subida. Siempre devolvemos 200 (salvo 401) para
// que Telegram no reintente en bucle.
//
// El bot es transaccional: keyword/payload → recurso. Si el lead manda texto
// libre estando en mitad del funnel, le ofrecemos un handoff a WhatsApp (datos
// crudos a `handoffs`); el agente externo de WhatsApp atiende.
//
// Cualificación pre-msg0 (ver docs/agente-funnel.md §3.d): si el LM declara
// `qualification` + `assets` con >1 variante, antes de entregar el recurso
// mandamos una pregunta de 1 click. El handler de callback_query procesa la
// respuesta, escribe `awareness_level`/`tools_used`/`qualified_at` y entrega
// la variante correcta. LMs sin estos campos siguen flujo legacy.

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type TgUser = { id: number; username?: string; first_name?: string }
type TgCallbackQuery = {
  id: string
  from?: TgUser
  data?: string
  message?: { chat?: { id: number } }
}
type TgUpdate = {
  message?: { text?: string; from?: TgUser; chat?: { id: number } }
  callback_query?: TgCallbackQuery
}

type LeadMagnetRow = {
  id: string
  title: string
  description: string | null
  asset_url: string | null
  offer_id: string | null
  sequence_id: string | null
  niche: string | null
  tool_slug: string | null
  format: string | null
  assumed_tool: string | null
  assumed_familiarity: string | null
  qualification: unknown
  assets: unknown
}

const LEAD_MAGNET_COLUMNS =
  "id, title, description, asset_url, offer_id, sequence_id, niche, tool_slug, format, assumed_tool, assumed_familiarity, qualification, assets"

type LeadSummary = {
  id: string
  status: string | null
  sequence_id: string | null
  awaiting: string | null
}

type AdminClient = ReturnType<typeof createAdminClient>

const CANCEL_RE = /^(no|cancelar|d[eé]jalo|paso|stop|cancel)\b/i

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  const header = request.headers.get("x-telegram-bot-api-secret-token")
  if (!secret || !header || !constantTimeEqual(header, secret)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  let update: TgUpdate
  try {
    update = (await request.json()) as TgUpdate
  } catch {
    return NextResponse.json({ ok: true })
  }

  // Callback_query (click en inline button con callback_data) tiene
  // prioridad: si llega, procesamos y salimos. Telegram puede mandar
  // updates con ambos campos en raros casos, pero por contrato el
  // callback es el evento dominante.
  if (update.callback_query?.from && update.callback_query.data) {
    try {
      await handleCallback(update.callback_query)
    } catch (err) {
      console.error("[telegram] error procesando callback", err)
      await alertOps("telegram/callback", err)
    }
    return NextResponse.json({ ok: true })
  }

  const from = update.message?.from
  const text = update.message?.text?.trim()
  if (!from || !text) return NextResponse.json({ ok: true })

  try {
    await handleMessage({
      telegramId: from.id,
      username: from.username,
      firstName: from.first_name,
      text,
    })
  } catch (err) {
    console.error("[telegram] error procesando mensaje", err)
    await alertOps("telegram/message", err)
  }

  return NextResponse.json({ ok: true })
}

async function handleMessage(opts: {
  telegramId: number
  username?: string
  firstName?: string
  text: string
}) {
  const { telegramId, username, firstName, text } = opts
  const supabase = createAdminClient()

  // FSM previa: si el lead ya estaba esperando datos de handoff, ese mensaje es
  // la respuesta — procesamos y salimos (sin lookup de keyword: la conversación
  // de handoff tiene prioridad para evitar entregar recursos accidentalmente).
  // `/start ...` sí lo dejamos pasar como escape hatch.
  const existing = await loadLeadByTelegramId(supabase, telegramId)
  if (existing?.awaiting === "handoff" && !text.startsWith("/start")) {
    await handleHandoffReply(supabase, existing, { telegramId, username, firstName, text })
    return
  }

  const bareStart = text === "/start"

  // Ruteo: "/start <payload>" → por payload; texto suelto → por keyword.
  let lookup: { column: "payload" | "keyword"; value: string } | null = null
  if (text.startsWith("/start")) {
    const payload = text.slice("/start".length).trim()
    if (payload) lookup = { column: "payload", value: payload }
  } else {
    lookup = { column: "keyword", value: text.toLowerCase() }
  }

  let leadMagnet: LeadMagnetRow | null = null
  if (lookup) {
    let q = supabase
      .from("lead_magnets")
      .select(LEAD_MAGNET_COLUMNS)
      .eq("status", "published")
    q =
      lookup.column === "payload"
        ? q.eq("payload", lookup.value)
        : q.ilike("keyword", lookup.value)
    const { data } = await q.limit(1).maybeSingle()
    leadMagnet = (data as LeadMagnetRow | null) ?? null
  }

  const lead = await upsertLead(supabase, {
    telegramId,
    username,
    firstName,
    sourceLeadMagnetId: leadMagnet?.id ?? null,
    niche: leadMagnet?.niche ?? null,
  })
  const leadId = lead?.id ?? null

  // Sin recurso: tres escenarios — bienvenida fría, lead conocido conversando, palabra desconocida sin contexto.
  if (!leadMagnet) {
    // Si el lead está esperando una cualificación y nos manda texto libre
    // (en vez de pulsar un botón), no le pasamos a handoff prematuro —
    // tendría que cerrar primero la pregunta. Le damos un empujón.
    const pendingQualLmId = parseAwaitingQualification(lead?.awaiting ?? null)
    if (pendingQualLmId && leadId) {
      await sendMessage(
        telegramId,
        "👆 Pulsa una de las opciones del mensaje anterior para recibir tu recurso.",
      )
      return
    }

    const inConversation =
      !!lead?.sequence_id ||
      (lead?.status &&
        ["active", "buyer", "customer", "nurturing"].includes(lead.status))

    if (bareStart) {
      await sendMessage(
        telegramId,
        "👋 ¡Bienvenido! Vuelve al vídeo y usa el enlace o la palabra exacta del comentario para recibir tu recurso.",
      )
      if (leadId) await logEvent(supabase, leadId, "start", { unmatched: text })
      return
    }

    if (inConversation && leadId) {
      // El lead está dentro y se sale del guion: ofrecemos handoff a WhatsApp.
      // No respondemos "no encuentro recurso" (frío) ni un "te leí" muerto.
      await setAwaiting(supabase, leadId, "handoff")
      await sendMessage(
        telegramId,
        [
          "👀 Te he leído. Si tienes una duda concreta, te paso con el equipo por WhatsApp — ahí se charla mejor.",
          "",
          "Mándame en <b>UN solo mensaje</b>:",
          "• Tu nombre",
          "• A qué te dedicas",
          "• Tu WhatsApp (formato +34…)",
          "• Tu duda en una línea",
          "",
          "O escribe <i>cancelar</i> y seguimos con los mensajes.",
        ].join("\n"),
      )
      await logEvent(supabase, leadId, "comment", { kind: "handoff_requested", text })
      return
    }

    // Lead nuevo sin payload conocido: el mensaje original tiene sentido.
    await sendMessage(
      telegramId,
      "🤔 No encuentro ese recurso. Usa el enlace o la palabra exacta del comentario del vídeo.",
    )
    if (leadId) await logEvent(supabase, leadId, "start", { unmatched: text })
    return
  }

  // Cualificación pre-msg0: si el LM declara `qualification` y `assets`
  // con más de una variante, mandamos la pregunta y diferimos la entrega
  // hasta el callback. Si solo hay una variante (o ninguna), seguimos por
  // el flujo legacy con el `asset_url` directo.
  const qualification = parseQualification(leadMagnet.qualification)
  const assets = parseAssets(leadMagnet.assets)
  if (qualification && variantCount(assets) > 1 && leadId) {
    await sendQualification(supabase, leadId, telegramId, leadMagnet, qualification)
    return
  }

  // Flujo directo. Si hay variantes (pero sin qualification, o con una sola),
  // usamos `assumed_familiarity` para decidir cuál servir.
  const variant = defaultVariantFor(leadMagnet.assumed_familiarity)
  const url =
    variantCount(assets) > 0
      ? selectAssetUrl(assets, variant, leadMagnet.asset_url)
      : leadMagnet.asset_url

  await deliverResource(supabase, leadId, telegramId, leadMagnet, url, {
    inferredAwareness: awarenessFromAssumed(leadMagnet.assumed_familiarity),
  })
}

/**
 * Manda la pregunta de cualificación con botones callback. El lead queda en
 * `awaiting = qualification:<lmId>` para que un `/start` repetido re-envíe la
 * misma pregunta (idempotente) y para que texto libre durante la espera no
 * dispare el handoff prematuro.
 */
async function sendQualification(
  supabase: AdminClient,
  leadId: string,
  telegramId: number,
  leadMagnet: LeadMagnetRow,
  qualification: QualificationConfig,
) {
  const buttons: InlineButton[] = qualification.options.map((opt, idx) => ({
    text: opt.label,
    callback_data: encodeQualCallback(leadMagnet.id, idx),
  }))
  await sendMessage(telegramId, escapeHtml(qualification.question), { buttons })
  await setAwaiting(supabase, leadId, awaitingQualificationValue(leadMagnet.id))
  await logEvent(supabase, leadId, "comment", {
    kind: "qualification_sent",
    lm: leadMagnet.id,
  })
}

/**
 * Click del lead en un botón de cualificación. Resolvemos opción → escribimos
 * `awareness_level` / `tools_used` / `qualified_at`, limpiamos awaiting y
 * entregamos la variante del asset que toca al perfil. Si el callback es
 * inválido o el LM ya no existe, solo apagamos el spinner.
 */
async function handleCallback(cq: TgCallbackQuery) {
  const data = cq.data
  const from = cq.from
  if (!data || !from) return

  // MVP teleport (consejo-pro 2026-06-08): callback_data "teleport:<step>" salta al
  // step indicado dentro del sequence en el que el lead está. Si ya pasó de ese
  // step, ignoramos (idempotente). No tocamos lib/funnel — actualización inline.
  if (data.startsWith("teleport:")) {
    await handleTeleport(cq, data)
    return
  }

  const parsed = decodeQualCallback(data)
  if (!parsed) {
    await answerCallbackQuery(cq.id)
    return
  }

  // Ack inmediato — Telegram exige < ~5s para apagar el spinner.
  await answerCallbackQuery(cq.id, "Recibido ✓")

  const supabase = createAdminClient()
  const { data: lmRaw } = await supabase
    .from("lead_magnets")
    .select(LEAD_MAGNET_COLUMNS)
    .eq("id", parsed.leadMagnetId)
    .eq("status", "published")
    .maybeSingle()
  const leadMagnet = (lmRaw as LeadMagnetRow | null) ?? null
  if (!leadMagnet) return

  const qualification = parseQualification(leadMagnet.qualification)
  const option = qualification?.options[parsed.optionIdx]
  if (!qualification || !option) return

  const lead = await loadLeadByTelegramId(supabase, from.id)
  if (!lead) return

  // El click solo aplica si veníamos cualificando ESTE LM. Un callback con
  // un LM que no coincide con `awaiting` es ruido (botón viejo de un msg
  // anterior, navegación cruzada) — entregamos igual pero loggeamos.
  const awaitedLmId = parseAwaitingQualification(lead.awaiting)
  if (awaitedLmId && awaitedLmId !== leadMagnet.id) {
    await logEvent(supabase, lead.id, "comment", {
      kind: "qualification_stale_click",
      awaited: awaitedLmId,
      clicked: leadMagnet.id,
    })
  }

  // Si la opción declara `product_aware`+, asumimos que el lead conoce la
  // tool del LM → sumamos al inventario `tools_used` (sin duplicar).
  const toolToAdd =
    leadMagnet.assumed_tool &&
    (option.awareness === "product_aware" || option.awareness === "most_aware")
      ? leadMagnet.assumed_tool
      : null

  await applyQualificationResult(supabase, lead.id, {
    awareness: option.awareness,
    addTool: toolToAdd,
  })

  const assets = parseAssets(leadMagnet.assets)
  const url = selectAssetUrl(assets, option.asset_variant, leadMagnet.asset_url)
  await deliverResource(supabase, lead.id, from.id, leadMagnet, url, {
    qualifiedVariant: option.asset_variant,
  })
}

/**
 * Persiste el resultado de la cualificación: nivel, suma de tool conocida,
 * timestamp y limpieza del awaiting. Lee `tools_used` primero para hacer el
 * push idempotente (no añade duplicados). Race conditions ignoradas —
 * estamos en single-user-one-click.
 */
async function applyQualificationResult(
  supabase: AdminClient,
  leadId: string,
  opts: { awareness: AwarenessLevel; addTool: string | null },
) {
  let nextTools: string[] | undefined
  if (opts.addTool) {
    const { data } = await supabase
      .from("leads")
      .select("tools_used")
      .eq("id", leadId)
      .maybeSingle()
    const existing = Array.isArray(data?.tools_used)
      ? (data!.tools_used as string[])
      : []
    nextTools = existing.includes(opts.addTool)
      ? existing
      : [...existing, opts.addTool]
  }

  const now = new Date().toISOString()
  await supabase
    .from("leads")
    .update({
      awareness_level: opts.awareness,
      qualified_at: now,
      awaiting: null,
      last_active_at: now,
      ...(nextTools ? { tools_used: nextTools } : {}),
    })
    .eq("id", leadId)
}

/**
 * Entrega real del recurso: msg0 (título + descripción + botón si hay URL),
 * empujón al canal, log y enrolamiento en la secuencia de subida. Helper
 * compartido entre el flujo legacy (sin cualificación) y el callback de
 * cualificación. `meta` queda en el funnel_event para auditoría.
 */
async function deliverResource(
  supabase: AdminClient,
  leadId: string | null,
  telegramId: number,
  leadMagnet: LeadMagnetRow,
  assetUrl: string | null,
  meta: { qualifiedVariant?: string; inferredAwareness?: AwarenessLevel } = {},
) {
  const buttons: InlineButton[] | undefined = assetUrl
    ? [{ text: "📥 Abrir recurso", url: assetUrl }]
    : undefined
  await sendMessage(
    telegramId,
    `🎁 <b>${escapeHtml(leadMagnet.title)}</b>\n\n${escapeHtml(
      leadMagnet.description ?? "Aquí tienes tu recurso.",
    )}`,
    { buttons },
  )

  if (!leadId) return
  await logEvent(
    supabase,
    leadId,
    "deliver",
    { ...meta, format: leadMagnet.format ?? null },
    leadMagnet.id,
    leadMagnet.offer_id,
  )

  // Empujar al canal aquí mismo: el "caliente" que se va sin abrir el msg 1 ya
  // queda enganchado al maratón. Sin secuencia (`sequence_id` null) este es su
  // único punto de captura al canal — sin esto, se quedaría en 'new' para siempre.
  const channel = getChannelInviteUrl()
  if (channel) {
    await sendMessage(
      telegramId,
      "📡 Y aquí es donde sigo soltando estas cosas — workflows, recursos y noticias de IA, sin ruido.",
      { buttons: [{ text: "📡 Entrar al canal", url: channel }] },
    )
  }

  // Inscribir en la secuencia de subida. lib/funnel es el ÚNICO sitio que mueve estados.
  if (leadMagnet.sequence_id) {
    await enrollInSequence(supabase, leadId, leadMagnet.sequence_id)
  }
}

/**
 * Segundo mensaje de la conversación de handoff: extraemos número de WhatsApp,
 * guardamos texto crudo (nombre / profesión / duda los lee el agente humano), y
 * limpiamos el awaiting. Si el lead cancela, salimos limpios.
 */
async function handleHandoffReply(
  supabase: AdminClient,
  lead: LeadSummary,
  opts: { telegramId: number; username?: string; firstName?: string; text: string },
) {
  const { telegramId, username, firstName, text } = opts

  if (CANCEL_RE.test(text.trim())) {
    await setAwaiting(supabase, lead.id, null)
    await sendMessage(telegramId, "Sin problema, seguimos con los mensajes. 🙂")
    await logEvent(supabase, lead.id, "comment", { kind: "handoff_cancelled", text })
    return
  }

  const phone = extractPhone(text)
  if (!phone) {
    await sendMessage(
      telegramId,
      "No vi un WhatsApp en tu mensaje. Mándalo en formato <b>+34…</b> junto a tu nombre, profesión y duda. O escribe <i>cancelar</i>.",
    )
    return
  }

  const { error: insertErr } = await supabase.from("handoffs").insert({
    lead_id: lead.id,
    channel: "whatsapp",
    contact: phone,
    context: {
      raw_text: text,
      telegram_username: username ?? null,
      first_name: firstName ?? null,
      sequence_id: lead.sequence_id,
      from_status: lead.status,
    },
  })
  if (insertErr) {
    console.error("[telegram] insert handoff failed", insertErr)
    await sendMessage(telegramId, "Vaya, algo se ha torcido al guardarlo. Inténtalo de nuevo en un momento.")
    return
  }

  await setAwaiting(supabase, lead.id, null)
  await sendMessage(
    telegramId,
    "🤝 Anotado. Te escribimos por WhatsApp en breve. Mientras, sigo con los mensajes por aquí.",
  )
  await logEvent(supabase, lead.id, "comment", { kind: "handoff_collected", phone })
}

/** Update mínimo del FSM en leads. null = libera la espera. */
async function setAwaiting(
  supabase: AdminClient,
  leadId: string,
  value: string | null,
) {
  await supabase.from("leads").update({ awaiting: value }).eq("id", leadId)
}

/**
 * Extrae un número de teléfono permisivo. No validamos país: nos basta con
 * "parece un número internacional" — el agente humano lo confirma al llamar.
 */
function extractPhone(text: string): string | null {
  const m = text.match(/\+?\d[\d\s().\-]{7,}\d/)
  if (!m) return null
  const cleaned = m[0].replace(/[^\d+]/g, "")
  // Mínimo 9 dígitos efectivos (descarta años, pesos, códigos cortos).
  if (cleaned.replace(/^\+/, "").length < 9) return null
  return cleaned
}

/**
 * Teleport MVP: el lead pulsa un botón con callback_data "teleport:<step>" y
 * saltamos su `sequence_step` para que el siguiente tick del cron mande el step
 * destino dentro de SU mismo sequence. Idempotente: si ya está en o más adelante
 * del target, no toca nada. No mueve buyers/customers.
 */
async function handleTeleport(cq: TgCallbackQuery, data: string) {
  const target = Number.parseInt(data.slice("teleport:".length), 10)
  if (!Number.isFinite(target) || target < 1) {
    await answerCallbackQuery(cq.id)
    return
  }

  // Ack inmediato. Telegram exige <5s o el spinner se queda colgado.
  await answerCallbackQuery(cq.id, "Vamos al siguiente")

  const from = cq.from
  if (!from) return

  const supabase = createAdminClient()
  const { data: lead } = await supabase
    .from("leads")
    .select("id, status, sequence_id, sequence_step")
    .eq("telegram_id", from.id)
    .maybeSingle()
  if (!lead?.sequence_id) return
  if (lead.status === "buyer" || lead.status === "customer") return

  const currentStep = (lead.sequence_step as number) ?? 0
  if (currentStep >= target - 1) {
    // El lead ya está en o más adelante del target (botón viejo o doble click).
    await supabase.from("funnel_events").insert({
      lead_id: lead.id as string,
      type: "click",
      metadata: { kind: "teleport_stale", target_step: target, current_step: currentStep },
    })
    return
  }

  // El cron busca `sequence_step + 1` para el siguiente envío, así que ponemos
  // sequence_step = target - 1 y next_message_at = ahora. Próximo tick (≤15 min)
  // entregará el step destino.
  await supabase
    .from("leads")
    .update({
      sequence_step: target - 1,
      next_message_at: new Date().toISOString(),
    })
    .eq("id", lead.id)

  await supabase.from("funnel_events").insert({
    lead_id: lead.id as string,
    type: "click",
    metadata: { kind: "teleport", target_step: target, from_step: currentStep },
  })
}

async function loadLeadByTelegramId(
  supabase: AdminClient,
  telegramId: number,
): Promise<LeadSummary | null> {
  const { data } = await supabase
    .from("leads")
    .select("id, status, sequence_id, awaiting")
    .eq("telegram_id", telegramId)
    .maybeSingle()
  if (!data) return null
  return {
    id: data.id as string,
    status: (data.status as string | null) ?? null,
    sequence_id: (data.sequence_id as string | null) ?? null,
    awaiting: (data.awaiting as string | null) ?? null,
  }
}

async function upsertLead(
  supabase: AdminClient,
  opts: {
    telegramId: number
    username?: string
    firstName?: string
    sourceLeadMagnetId: string | null
    niche: string | null
  },
): Promise<LeadSummary | null> {
  const { telegramId, username, firstName, sourceLeadMagnetId, niche } = opts
  const now = new Date().toISOString()

  const { data: existing } = await supabase
    .from("leads")
    .select("id, status, sequence_id, awaiting, source_lead_magnet_id, niche")
    .eq("telegram_id", telegramId)
    .maybeSingle()

  if (existing) {
    // No tocamos status (no degradamos a un comprador). Mantenemos primer source/niche.
    await supabase
      .from("leads")
      .update({
        telegram_username: username ?? null,
        first_name: firstName ?? null,
        last_active_at: now,
        ...(existing.source_lead_magnet_id || !sourceLeadMagnetId
          ? {}
          : { source_lead_magnet_id: sourceLeadMagnetId }),
        ...(existing.niche || !niche ? {} : { niche }),
      })
      .eq("id", existing.id)
    return {
      id: existing.id as string,
      status: (existing.status as string | null) ?? null,
      sequence_id: (existing.sequence_id as string | null) ?? null,
      awaiting: (existing.awaiting as string | null) ?? null,
    }
  }

  const { data: created } = await supabase
    .from("leads")
    .insert({
      telegram_id: telegramId,
      telegram_username: username ?? null,
      first_name: firstName ?? null,
      platform: "telegram",
      status: "active",
      source_lead_magnet_id: sourceLeadMagnetId,
      niche,
      last_active_at: now,
    })
    .select("id, status, sequence_id, awaiting")
    .single()

  if (!created) return null
  return {
    id: created.id as string,
    status: (created.status as string | null) ?? null,
    sequence_id: (created.sequence_id as string | null) ?? null,
    awaiting: (created.awaiting as string | null) ?? null,
  }
}

async function logEvent(
  supabase: AdminClient,
  leadId: string,
  type: string,
  metadata: Record<string, unknown> | null = null,
  leadMagnetId: string | null = null,
  offerId: string | null = null,
) {
  await supabase.from("funnel_events").insert({
    lead_id: leadId,
    type,
    metadata,
    lead_magnet_id: leadMagnetId,
    offer_id: offerId,
  })
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}
