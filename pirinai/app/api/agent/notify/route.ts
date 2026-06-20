import { NextResponse, type NextRequest } from "next/server"
import { guardAgent } from "@/lib/agent-auth"
import { sendMessage, type InlineButton, type InlineUrlButton } from "@/lib/telegram"

/**
 * Notificación al grupo Telegram humano↔agentes.
 *
 * chat_id HARDCODED a -5210687211: aunque el agente comprometa el bearer,
 * NO puede usar este endpoint para spammear otros chats (en particular,
 * usuarios del bot pirinaibot que ya hablaron con él).
 *
 * Body JSON:
 *   {
 *     text: string,                         // ≤ 4000 chars
 *     buttons?: [{ text: string, url: string }],
 *     preview?: boolean                     // permite preview de links (default: false)
 *   }
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const AGENT_GROUP_CHAT_ID = -5210687211 as const
const MAX_TEXT = 4000 // Telegram max 4096, dejamos margen.

type Body = {
  text?: unknown
  buttons?: unknown
  preview?: unknown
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

  if (typeof body.text !== "string" || body.text.length === 0) {
    return NextResponse.json({ error: "text requerido" }, { status: 400 })
  }
  if (body.text.length > MAX_TEXT) {
    return NextResponse.json({ error: `text > ${MAX_TEXT} chars` }, { status: 400 })
  }

  let buttons: InlineButton[] | undefined
  if (body.buttons) {
    if (!Array.isArray(body.buttons)) {
      return NextResponse.json({ error: "buttons debe ser array" }, { status: 400 })
    }
    // Este endpoint solo acepta botones URL (notificaciones al grupo).
    // callback_data buttons no aplican aquí — no hay handler vinculado.
    const checked: InlineUrlButton[] = []
    for (const b of body.buttons as unknown[]) {
      if (
        !b ||
        typeof b !== "object" ||
        typeof (b as { text?: unknown }).text !== "string" ||
        typeof (b as { url?: unknown }).url !== "string"
      ) {
        return NextResponse.json({ error: "buttons[*] debe ser { text, url }" }, { status: 400 })
      }
      const t = b as { text: string; url: string }
      checked.push({ text: t.text, url: t.url })
    }
    buttons = checked
  }

  const preview = body.preview === true

  const res = await sendMessage(AGENT_GROUP_CHAT_ID, body.text, { buttons, preview })
  if (!res.ok) {
    console.error(`[agent/notify] sendMessage failed: ${res.description} (${res.error_code})`)
    return NextResponse.json(
      { error: `Telegram: ${res.description ?? "unknown"}`, code: res.error_code ?? null },
      { status: 502 },
    )
  }

  console.log(`[agent/notify] sent to group ${AGENT_GROUP_CHAT_ID}, len=${body.text.length}`)
  return NextResponse.json({ ok: true })
}
