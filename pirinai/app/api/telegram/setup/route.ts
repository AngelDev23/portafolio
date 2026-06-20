import { NextResponse } from "next/server"
import { setWebhook, getWebhookInfo } from "@/lib/telegram"
import { constantTimeEqual } from "@/lib/agent-auth"

// Registra el webhook del bot UNA vez, usando las env vars ya presentes en Vercel.
// El secret va en el header Authorization (NO en la URL: un query param queda
// registrado en los logs de Vercel/proxies). Tras desplegar, ejecútalo así:
//
//   curl -H "Authorization: Bearer <TELEGRAM_WEBHOOK_SECRET>" \
//        https://<dominio>/api/telegram/setup
//
// Para un túnel local (ngrok/cloudflared), añade ?url=https://... al final.
// El webhook se registra apuntando al MISMO dominio donde llamas a esta ruta.

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  const auth = request.headers.get("authorization") ?? ""
  const provided = auth.startsWith("Bearer ") ? auth.slice("Bearer ".length).trim() : ""
  if (!secret || !provided || !constantTimeEqual(provided, secret)) {
    return NextResponse.json(
      { ok: false, error: "No autorizado. Pasa el secret en el header Authorization: Bearer." },
      { status: 401 },
    )
  }

  // Por defecto, el dominio donde abres esta ruta. O pásala explícita con
  // ?url=  (útil para un túnel ngrok/cloudflared cuando pruebas en local).
  const host =
    request.headers.get("host") ??
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
  const override = query.get("url")
  const webhookUrl = override ?? (host ? `https://${host}/api/telegram` : null)

  if (!webhookUrl || !webhookUrl.startsWith("https://")) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Telegram exige una URL pública https; localhost no sirve. Usa un deploy preview o un túnel (ngrok/cloudflared) y pásalo con ?url=https://....",
      },
      { status: 400 },
    )
  }

  const set = await setWebhook(webhookUrl, secret)
  const info = await getWebhookInfo()
  return NextResponse.json({ webhookUrl, set, info })
}
