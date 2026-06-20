import { NextResponse, type NextRequest } from "next/server"
import { guardAgent } from "@/lib/agent-auth"

/**
 * Asegura los "assets" automatizables de ManyChat para una entrada de funnel
 * nueva. SOLO lo que la API permite — confirmado vía comunidad oficial:
 *
 *   ManyChat NO expone endpoint para crear Flows ni Growth Tools.
 *   (https://community.manychat.com/general-q-a-43/manychat-api-create-flow-3375)
 *
 * En consecuencia, este endpoint hace exclusivamente:
 *   1. getInfo (sanity).
 *   2. Asegura un Custom Field para el deep-link (lo crea si no existe).
 *
 * El Flow + el Growth Tool "Comment Reply" SE CREAN A MANO en la UI de
 * ManyChat (o con OpenClaw Browser automatizando esos clicks). Ver spec
 * §6.5.2 del funnelmaster.
 *
 * Body JSON:
 *   {
 *     custom_field_name?: string   // por defecto "telegram_deep_link"
 *   }
 *
 * Devuelve:
 *   { ok, custom_field_id, custom_field_name, created, page, ui_steps }
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MANYCHAT_API = "https://api.manychat.com"

type Body = { custom_field_name?: unknown }

async function mc<T = Record<string, unknown>>(
  token: string,
  path: string,
  payload?: unknown,
): Promise<{ ok: boolean; status: number; data: T }> {
  const init: RequestInit = {
    method: payload === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  }
  if (payload !== undefined) init.body = JSON.stringify(payload)
  const res = await fetch(`${MANYCHAT_API}${path}`, init)
  let data: T
  try {
    data = (await res.json()) as T
  } catch {
    data = {} as T
  }
  return { ok: res.ok, status: res.status, data }
}

export async function POST(request: NextRequest) {
  const guard = guardAgent(request, "FUNNEL_AGENT_SECRET")
  if (guard) return guard

  const token = process.env.MANYCHAT_API_TOKEN
  if (!token) {
    return NextResponse.json(
      { error: "MANYCHAT_API_TOKEN no configurada en este entorno" },
      { status: 500 },
    )
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Body JSON inválido" }, { status: 400 })
  }

  const custom_field_name =
    typeof body.custom_field_name === "string" && body.custom_field_name.trim().length > 0
      ? body.custom_field_name.trim()
      : "telegram_deep_link"

  if (!/^[a-zA-Z0-9_]{1,40}$/.test(custom_field_name)) {
    return NextResponse.json(
      { error: "custom_field_name inválido (a-zA-Z0-9_, 1..40)" },
      { status: 400 },
    )
  }

  // ── 1. Page info (sanity + page_id si se necesita) ────────────────────
  const info = await mc<{ data?: { id?: string; name?: string } }>(token, "/fb/page/getInfo")
  if (!info.ok) {
    return NextResponse.json(
      { error: `ManyChat getInfo (HTTP ${info.status}): ${JSON.stringify(info.data)}` },
      { status: 502 },
    )
  }
  const page = info.data?.data ?? null

  // ── 2. Custom Field: get-or-create idempotente ────────────────────────
  const fields = await mc<{ data?: Array<{ id: string; name: string }> }>(
    token,
    "/fb/page/getCustomFields",
  )
  let custom_field_id: string | null = null
  let created = false
  if (fields.ok && Array.isArray(fields.data?.data)) {
    const found = fields.data.data?.find((f) => f.name === custom_field_name)
    if (found) custom_field_id = found.id
  }
  if (!custom_field_id) {
    const cf = await mc<{ data?: { id?: string } }>(token, "/fb/page/createCustomField", {
      caption: custom_field_name,
      type: "text",
    })
    if (!cf.ok) {
      return NextResponse.json(
        { error: `ManyChat createCustomField (HTTP ${cf.status}): ${JSON.stringify(cf.data)}` },
        { status: 502 },
      )
    }
    custom_field_id = cf.data?.data?.id ?? null
    created = true
  }

  console.log(
    `[agent/manychat/setup-asset] cf=${custom_field_name} id=${custom_field_id} created=${created}`,
  )

  return NextResponse.json({
    ok: true,
    page,
    custom_field_id,
    custom_field_name,
    created,
    note:
      "La API de ManyChat NO permite crear Flows ni Growth Tools (comment-reply). " +
      "Para conectar el reel con el DM, sigue el flujo §6.5.2 del spec: " +
      "OpenClaw Browser navega ManyChat UI y crea el Growth Tool a mano.",
    ui_steps: [
      "1. ManyChat → Automation → Growth Tools → + New Growth Tool",
      "2. Tipo: Comment Reply (o Comment Auto Reply)",
      "3. Seleccionar reel/post fuente",
      "4. Keyword: <keyword exacta de la entrada>",
      "5. Acción: enviar Flow (Flow base creado a mano una vez, reutilizable)",
      "6. Toggle Active → ON",
    ],
  })
}
