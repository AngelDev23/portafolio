import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"

// Verificación de la cabecera `Stripe-Signature` SIN el SDK de Stripe: replica
// lo que hace stripe.webhooks.constructEvent (HMAC-SHA256 sobre `${t}.${rawBody}`
// con tolerancia anti-replay). Extraído del route handler para poder testearlo
// de forma aislada (lib/stripe-signature.test.ts).

/** Tolerancia anti-replay por defecto, en segundos (5 min, igual que Stripe). */
const DEFAULT_TOLERANCE_S = 300

/**
 * Verifica la firma. `nowMs` es inyectable solo para tests deterministas; en
 * producción usa el reloj real.
 */
export function verifyStripeSignature(
  rawBody: string,
  sigHeader: string | null,
  secret: string,
  toleranceSeconds: number = DEFAULT_TOLERANCE_S,
  nowMs: number = Date.now(),
): boolean {
  if (!sigHeader) return false
  let t: string | undefined
  const v1s: string[] = []
  for (const part of sigHeader.split(",")) {
    const i = part.indexOf("=")
    if (i === -1) continue
    const key = part.slice(0, i).trim()
    const val = part.slice(i + 1).trim()
    if (key === "t") t = val
    else if (key === "v1") v1s.push(val)
  }
  if (!t || v1s.length === 0) return false
  // Tolerancia anti-replay.
  if (Math.abs(nowMs / 1000 - Number(t)) > toleranceSeconds) return false

  const expected = createHmac("sha256", secret).update(`${t}.${rawBody}`, "utf8").digest("hex")
  const expBuf = Buffer.from(expected)
  return v1s.some((v1) => {
    const vBuf = Buffer.from(v1)
    return vBuf.length === expBuf.length && timingSafeEqual(vBuf, expBuf)
  })
}
