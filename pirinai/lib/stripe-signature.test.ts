import { describe, it, expect } from "vitest"
import { createHmac } from "node:crypto"
import { verifyStripeSignature } from "./stripe-signature"

const SECRET = "whsec_test_secret_para_unit_test"
const NOW_MS = 1_700_000_000_000
const T = Math.floor(NOW_MS / 1000)

function sign(rawBody: string, t = T, secret = SECRET): string {
  return createHmac("sha256", secret).update(`${t}.${rawBody}`, "utf8").digest("hex")
}

function header(rawBody: string, t = T, secret = SECRET): string {
  return `t=${t},v1=${sign(rawBody, t, secret)}`
}

describe("verifyStripeSignature", () => {
  const body = JSON.stringify({ type: "checkout.session.completed", data: {} })

  it("acepta una firma válida dentro de la tolerancia", () => {
    expect(verifyStripeSignature(body, header(body), SECRET, 300, NOW_MS)).toBe(true)
  })

  it("rechaza si falta la cabecera", () => {
    expect(verifyStripeSignature(body, null, SECRET, 300, NOW_MS)).toBe(false)
  })

  it("rechaza firma con secret incorrecto", () => {
    const bad = `t=${T},v1=${sign(body, T, "whsec_otro")}`
    expect(verifyStripeSignature(body, bad, SECRET, 300, NOW_MS)).toBe(false)
  })

  it("rechaza si el body fue manipulado tras firmar", () => {
    const h = header(body)
    expect(verifyStripeSignature(body + "tampered", h, SECRET, 300, NOW_MS)).toBe(false)
  })

  it("rechaza timestamp fuera de la tolerancia anti-replay", () => {
    const old = T - 1000 // 1000s > 300s
    expect(verifyStripeSignature(body, header(body, old), SECRET, 300, NOW_MS)).toBe(false)
  })

  it("rechaza cabecera sin t o sin v1", () => {
    expect(verifyStripeSignature(body, `v1=${sign(body)}`, SECRET, 300, NOW_MS)).toBe(false)
    expect(verifyStripeSignature(body, `t=${T}`, SECRET, 300, NOW_MS)).toBe(false)
    expect(verifyStripeSignature(body, "basura-sin-igual", SECRET, 300, NOW_MS)).toBe(false)
  })

  it("acepta cuando una de varias firmas v1 coincide (rotación de secret)", () => {
    const h = `t=${T},v1=${sign(body, T, "whsec_viejo")},v1=${sign(body, T, SECRET)}`
    expect(verifyStripeSignature(body, h, SECRET, 300, NOW_MS)).toBe(true)
  })

  it("rechaza firma de longitud distinta sin lanzar (timingSafeEqual seguro)", () => {
    const h = `t=${T},v1=deadbeef`
    expect(verifyStripeSignature(body, h, SECRET, 300, NOW_MS)).toBe(false)
  })
})
