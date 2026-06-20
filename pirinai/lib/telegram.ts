import "server-only"

// Helper mínimo de la Telegram Bot API. El token vive en TELEGRAM_BOT_TOKEN (Vercel).

const API_BASE = "https://api.telegram.org"

function getToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) throw new Error("Falta TELEGRAM_BOT_TOKEN")
  return token
}

/**
 * Invite link público del canal de Telegram (broadcast = maratón del 95% que no
 * compra en el sprint del bot). Opcional: si no está configurado, todo el flujo
 * sigue funcionando sin canal (degradación silenciosa).
 */
export function getChannelInviteUrl(): string | null {
  return process.env.TELEGRAM_CHANNEL_INVITE_URL?.trim() || null
}

type TgResult<T = unknown> = {
  ok: boolean
  result?: T
  description?: string
  error_code?: number
}

export async function tg<T = unknown>(
  method: string,
  params: Record<string, unknown> = {},
): Promise<TgResult<T>> {
  const res = await fetch(`${API_BASE}/bot${getToken()}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(params),
  })
  return (await res.json()) as TgResult<T>
}

// Botones inline de Telegram: dos tipos soportados. Mantenemos
// compatibilidad con los call-sites legacy que solo declaran `url`.
export type InlineUrlButton = { text: string; url: string }
export type InlineCallbackButton = { text: string; callback_data: string }
export type InlineButton = InlineUrlButton | InlineCallbackButton

function isCallbackButton(b: InlineButton): b is InlineCallbackButton {
  return "callback_data" in b
}

export async function sendMessage(
  chatId: number | string,
  text: string,
  opts: { buttons?: InlineButton[]; preview?: boolean } = {},
) {
  const params: Record<string, unknown> = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: !opts.preview,
  }
  if (opts.buttons?.length) {
    params.reply_markup = {
      inline_keyboard: opts.buttons.map((b) => [
        isCallbackButton(b)
          ? { text: b.text, callback_data: b.callback_data }
          : { text: b.text, url: b.url },
      ]),
    }
  }
  return tg("sendMessage", params)
}

/**
 * Acuse de recibo a un callback de inline keyboard. Telegram exige llamar a
 * esto en < ~5s tras recibir el callback_query, o el spinner del botón se
 * queda colgado en el cliente. Pasarle `text` muestra un toast efímero al
 * usuario; sin `text` solo apaga el spinner.
 */
export async function answerCallbackQuery(
  callbackQueryId: string,
  text?: string,
) {
  const params: Record<string, unknown> = { callback_query_id: callbackQueryId }
  if (text) params.text = text
  return tg("answerCallbackQuery", params)
}

export async function setWebhook(url: string, secretToken: string) {
  return tg("setWebhook", {
    url,
    secret_token: secretToken,
    // `callback_query` habilita la recepción de clicks en inline buttons
    // con callback_data (cualificación pre-msg0, ver lib/funnel-qualification).
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  })
}

export async function getWebhookInfo() {
  return tg("getWebhookInfo")
}
