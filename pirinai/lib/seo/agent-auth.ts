import { NextResponse, type NextRequest } from "next/server"
import { constantTimeEqual } from "@/lib/agent-auth"

/**
 * Valida el header X-Agent-Token contra SEO_AGENT_TOKEN env var.
 * Devuelve NextResponse 401 si falla, null si pasa.
 *
 * El token se genera en el dashboard del usuario y se guarda en Vercel env vars.
 * Si se filtra, regenerar la env y el agente externo deja de poder escribir.
 */
export function assertAgentToken(req: NextRequest): NextResponse | null {
  const expected = process.env.SEO_AGENT_TOKEN
  if (!expected) {
    // Sin token configurado en el server → bloquear por defecto. Más seguro que
    // dejar pasar todo si la env no está puesta.
    return NextResponse.json(
      { error: "SEO_AGENT_TOKEN not configured on server" },
      { status: 503 },
    )
  }

  const provided = req.headers.get("x-agent-token")
  if (!provided || !constantTimeEqual(provided, expected)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  return null
}
