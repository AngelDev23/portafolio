import { type NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "node:crypto"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import { pingIndexNow } from "@/lib/seo/indexnow"

/**
 * Endpoint server-to-server para que agentes externos disparen un ping
 * IndexNow tras insertar/actualizar contenido en Supabase. Ej: el Blog
 * Writer agent, tras insertar un blog_post con status='published', llama
 * aquí con la URL pública del post para que Bing/Yandex/Naver indexen
 * en horas en lugar de días.
 *
 * Auth: Bearer TOOLS_AGENT_SECRET (mismo secret M2M que el resto de
 * endpoints /api/agent/*).
 *
 * Body: JSON con `urls: string[]` (URLs absolutas o relativas; las
 * relativas se prefijan con academia.pirinai.com).
 *
 * Devuelve 202 (accepted) fire-and-forget. El ping a IndexNow se hace
 * en background; no esperamos respuesta del servicio externo para no
 * bloquear al agente.
 */

function authOk(authHeader: string | null): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false
  const provided = authHeader.slice("Bearer ".length).trim()
  const expected = process.env.TOOLS_AGENT_SECRET
  if (!expected || expected.length < 32) return false
  if (provided.length !== expected.length) return false
  try {
    return timingSafeEqual(Buffer.from(provided), Buffer.from(expected))
  } catch {
    return false
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!authOk(request.headers.get("authorization"))) {
    console.warn("[indexnow/ping] unauthorized request")
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "Body JSON inválido. Esperaba { urls: string[] }" },
      { status: 400 },
    )
  }

  const rawUrls =
    body && typeof body === "object" && "urls" in body
      ? (body as { urls: unknown }).urls
      : null
  if (!Array.isArray(rawUrls) || rawUrls.length === 0) {
    return NextResponse.json(
      { error: "Campo 'urls' requerido (array de strings, no vacío)" },
      { status: 400 },
    )
  }
  if (rawUrls.length > 50) {
    return NextResponse.json(
      { error: "Máximo 50 URLs por ping" },
      { status: 400 },
    )
  }

  const origin = getAcademiaPublicOrigin()
  const normalized: string[] = []
  for (const u of rawUrls) {
    if (typeof u !== "string" || !u) continue
    if (u.startsWith("http://") || u.startsWith("https://")) {
      normalized.push(u)
    } else if (u.startsWith("/")) {
      normalized.push(`${origin}${u}`)
    } else {
      return NextResponse.json(
        { error: `URL inválida: ${u}. Debe ser absoluta (https://...) o relativa (/...).` },
        { status: 400 },
      )
    }
  }
  if (normalized.length === 0) {
    return NextResponse.json({ error: "Ninguna URL válida en el body" }, { status: 400 })
  }

  pingIndexNow(normalized)
  console.log(`[indexnow/ping] queued ${normalized.length} URL(s)`)
  return NextResponse.json(
    { status: "queued", count: normalized.length },
    { status: 202 },
  )
}
