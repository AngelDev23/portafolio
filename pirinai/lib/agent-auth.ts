import "server-only"
import { timingSafeEqual } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"

/**
 * Guardas de autenticación + IP allowlist para los endpoints /api/agent/*.
 *
 * Patrón: el agente externo (OpenClaw u otro) solo recibe un Bearer token
 * (FUNNEL_AGENT_SECRET / TOOLS_AGENT_SECRET / …). Las keys reales (Stripe,
 * Supabase, Telegram, Blob, ManyChat) viven SOLO en Vercel env y nunca salen
 * de las funciones. Si el token se filtra, el daño está acotado a las
 * operaciones que cada endpoint permite.
 *
 * IP allowlist (belt-and-suspenders): si `AGENT_ALLOWED_IPS` está definida
 * (lista separada por comas), las requests cuya IP de origen no esté en la
 * lista se rechazan. Suma a la regla de Vercel Firewall, no la sustituye.
 */

function bearer(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null
  return authHeader.slice("Bearer ".length).trim()
}

/**
 * Comparación de strings en tiempo constante (timing-safe). Exportada para
 * reusarse en validaciones de secrets fuera de los endpoints /api/agent/*
 * (webhook de Telegram, token del agente SEO) y evitar comparaciones con
 * `===`/`!==` que filtran longitud/contenido por timing. NO altera el
 * comportamiento de bearerOk/guardAgent (los endpoints del funnel agent).
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  try {
    return timingSafeEqual(Buffer.from(a), Buffer.from(b))
  } catch {
    return false
  }
}

/**
 * Verifica Bearer del header `Authorization` contra la env `envName`.
 * Devuelve `true` si coincide y el secret en env tiene longitud mínima
 * razonable (≥32 caracteres → evita configurar un token débil).
 */
export function bearerOk(request: NextRequest | Request, envName: string): boolean {
  const provided = bearer(request.headers.get("authorization"))
  if (!provided) return false
  const expected = process.env[envName]
  if (!expected || expected.length < 32) return false
  return constantTimeEqual(provided, expected)
}

/**
 * Comprueba que la IP de origen está en `AGENT_ALLOWED_IPS` (si la env
 * existe). Si la env NO existe, devuelve true (no enforce). Usar siempre
 * junto a `bearerOk` para defensa en profundidad.
 */
export function ipAllowed(request: NextRequest | Request): boolean {
  const allowed = process.env.AGENT_ALLOWED_IPS?.trim()
  if (!allowed) return true // sin enforce si no hay whitelist
  const allowedList = allowed.split(",").map((s) => s.trim()).filter(Boolean)
  if (allowedList.length === 0) return true

  // Vercel proxea: la IP real va en x-forwarded-for (primera entrada).
  const xff = request.headers.get("x-forwarded-for") ?? ""
  const ip = xff.split(",")[0]?.trim() || request.headers.get("x-real-ip") || ""
  return ip !== "" && allowedList.includes(ip)
}

/**
 * Atajo para los endpoints: verifica auth + IP en una llamada. Devuelve
 * la respuesta 401/403 si algo falla, o null si todo OK (siga el handler).
 *
 * `envName` puede ser un único nombre (caso común — write endpoints con
 * FUNNEL_AGENT_SECRET) o un array de nombres aceptados (caso read-only —
 * stats permite FUNNEL_AGENT_SECRET _o_ DASHBOARD_AGENT_SECRET con menor
 * privilegio para el panel). Pasa si CUALQUIERA de los secrets coincide.
 */
export function guardAgent(
  request: NextRequest | Request,
  envName: string | string[],
): NextResponse | null {
  if (!ipAllowed(request)) {
    return NextResponse.json({ error: "Forbidden (IP)" }, { status: 403 })
  }
  const names = Array.isArray(envName) ? envName : [envName]
  const ok = names.some((name) => bearerOk(request, name))
  if (!ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return null
}
