import "server-only"
import { sendMessage } from "@/lib/telegram"

// Alerting operacional al grupo humano↔agentes de Telegram. Para procesos
// desatendidos (cron del funnel, webhooks de Stripe/Telegram) un fallo se
// enterraba en console.error que nadie lee. alertOps() lo empuja al chat.
//
// Garantías:
//   - NUNCA lanza: un fallo de alerting no debe tumbar el handler que lo llama.
//   - Dedupe en memoria por (scope + mensaje de error) con ventana de 10 min:
//     un error que se repite en bucle no spamea el grupo. La caché vive en la
//     instancia caliente (Fluid Compute); en frío se re-alerta, que es lo deseable.

const ALERT_CHAT_ID = process.env.ALERT_CHAT_ID || "-5210687211"
const DEDUPE_WINDOW_MS = 10 * 60_000
const MAX_LEN = 3900 // límite de Telegram es 4096; dejamos margen.

const lastSent = new Map<string, number>()

function fmtErr(err: unknown): string {
  if (err instanceof Error) return `${err.name}: ${err.message}`
  try {
    return typeof err === "string" ? err : JSON.stringify(err)
  } catch {
    return "error no serializable"
  }
}

function fmtContext(context?: Record<string, unknown>): string {
  if (!context) return ""
  const parts: string[] = []
  for (const [k, v] of Object.entries(context)) {
    let val: string
    try {
      val = typeof v === "string" ? v : JSON.stringify(v)
    } catch {
      val = "[no serializable]"
    }
    parts.push(`${k}=${val}`)
  }
  return parts.length ? `\n${parts.join(" ")}` : ""
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

/**
 * Notifica un fallo al grupo de Telegram. `scope` identifica el origen
 * (p.ej. "cron/sequence"). `context` añade pares clave=valor de diagnóstico
 * (NO incluyas PII de leads: el grupo lo ven varios agentes).
 */
export async function alertOps(
  scope: string,
  err: unknown,
  context?: Record<string, unknown>,
): Promise<void> {
  try {
    const errMsg = fmtErr(err)
    const key = `${scope}:${errMsg}`
    const now = Date.now()
    const prev = lastSent.get(key)
    if (prev && now - prev < DEDUPE_WINDOW_MS) return
    lastSent.set(key, now)

    let text = `🚨 <b>[${escapeHtml(scope)}]</b>\n${escapeHtml(errMsg)}${escapeHtml(fmtContext(context))}`
    if (text.length > MAX_LEN) text = `${text.slice(0, MAX_LEN)}…`

    await sendMessage(ALERT_CHAT_ID, text, {})
  } catch (e) {
    // Última línea: si ni siquiera podemos alertar (Telegram caído, sin token),
    // al menos queda en los logs. Nunca propagamos.
    console.error("[alert] no se pudo enviar la alerta", e)
  }
}
