import { describe, it, expect } from "vitest"
import {
  parseQualification,
  parseAssets,
  variantCount,
  selectAssetUrl,
  defaultVariantFor,
  awarenessFromAssumed,
  encodeQualCallback,
  decodeQualCallback,
  awaitingQualificationValue,
  parseAwaitingQualification,
} from "./funnel-qualification"

describe("parseQualification", () => {
  const opt = (label: string) => ({
    label,
    awareness: "problem_aware",
    asset_variant: "beginner",
  })

  it("parsea un config válido con >=2 opciones", () => {
    const res = parseQualification({
      question: "¿Tu nivel?",
      options: [opt("Novato"), opt("Pro")],
    })
    expect(res).not.toBeNull()
    expect(res!.question).toBe("¿Tu nivel?")
    expect(res!.options).toHaveLength(2)
  })

  it("devuelve null si no es objeto", () => {
    expect(parseQualification(null)).toBeNull()
    expect(parseQualification("x")).toBeNull()
    expect(parseQualification(42)).toBeNull()
  })

  it("devuelve null sin question", () => {
    expect(parseQualification({ options: [opt("a"), opt("b")] })).toBeNull()
    expect(parseQualification({ question: "   ", options: [opt("a"), opt("b")] })).toBeNull()
  })

  it("devuelve null con menos de 2 opciones válidas", () => {
    expect(parseQualification({ question: "q", options: [opt("solo")] })).toBeNull()
    expect(parseQualification({ question: "q", options: [] })).toBeNull()
  })

  it("descarta opciones mal formadas (label/awareness/variant inválidos)", () => {
    const res = parseQualification({
      question: "q",
      options: [
        opt("ok1"),
        opt("ok2"),
        { label: "", awareness: "problem_aware", asset_variant: "beginner" },
        { label: "sin awareness", asset_variant: "beginner" },
        { label: "awareness malo", awareness: "xxx", asset_variant: "beginner" },
        { label: "variant malo", awareness: "most_aware", asset_variant: "xxx" },
        "no-objeto",
      ],
    })
    expect(res!.options).toHaveLength(2)
  })

  it("limita a 9 opciones (Telegram callback_data)", () => {
    const many = Array.from({ length: 15 }, (_, i) => opt(`o${i}`))
    const res = parseQualification({ question: "q", options: many })
    expect(res!.options).toHaveLength(9)
  })
})

describe("parseAssets / variantCount", () => {
  it("acepta strings y objetos {url}", () => {
    const map = parseAssets({
      beginner: "https://a/b.pdf",
      intermediate: { url: "https://a/i.pdf" },
      advanced: { caption: "x" }, // sin url → ignorado
    })
    expect(map.beginner).toBe("https://a/b.pdf")
    expect(map.intermediate).toBe("https://a/i.pdf")
    expect(map.advanced).toBeUndefined()
    expect(variantCount(map)).toBe(2)
  })

  it("devuelve {} para input no-objeto", () => {
    expect(parseAssets(null)).toEqual({})
    expect(variantCount(parseAssets("x"))).toBe(0)
  })

  it("recorta espacios y descarta vacíos", () => {
    const map = parseAssets({ beginner: "  https://a  ", intermediate: "   " })
    expect(map.beginner).toBe("https://a")
    expect(map.intermediate).toBeUndefined()
  })
})

describe("selectAssetUrl (fallback en cascada descendente)", () => {
  const assets = { beginner: "B", intermediate: "I" } as const

  it("devuelve el variant exacto si existe", () => {
    expect(selectAssetUrl(assets, "intermediate", null)).toBe("I")
  })

  it("cae hacia ABAJO cuando el pedido no existe", () => {
    expect(selectAssetUrl(assets, "advanced", null)).toBe("I")
    expect(selectAssetUrl({ beginner: "B" }, "advanced", null)).toBe("B")
  })

  it("NO sube: si pides beginner y solo hay advanced, va a legacy", () => {
    expect(selectAssetUrl({ advanced: "A" }, "beginner", "LEG")).toBe("LEG")
  })

  it("usa legacy cuando no hay nada por debajo", () => {
    expect(selectAssetUrl({}, "beginner", "LEG")).toBe("LEG")
    expect(selectAssetUrl({}, "beginner", null)).toBeNull()
  })
})

describe("defaults por familiaridad", () => {
  it("familiar → intermediate / product_aware", () => {
    expect(defaultVariantFor("familiar")).toBe("intermediate")
    expect(awarenessFromAssumed("familiar")).toBe("product_aware")
  })
  it("cualquier otra cosa → beginner / problem_aware", () => {
    expect(defaultVariantFor("unfamiliar")).toBe("beginner")
    expect(defaultVariantFor(null)).toBe("beginner")
    expect(awarenessFromAssumed(undefined)).toBe("problem_aware")
  })
})

describe("encode/decode callback de cualificación", () => {
  it("round-trip", () => {
    const data = encodeQualCallback("abc-123", 2)
    expect(data).toBe("q:abc-123:2")
    expect(decodeQualCallback(data)).toEqual({ leadMagnetId: "abc-123", optionIdx: 2 })
  })

  it("decodifica con UUID que contiene guiones (lastIndexOf)", () => {
    const id = "11111111-2222-3333-4444-555555555555"
    expect(decodeQualCallback(encodeQualCallback(id, 7))).toEqual({
      leadMagnetId: id,
      optionIdx: 7,
    })
  })

  it("devuelve null ante prefijo erróneo o índice inválido", () => {
    expect(decodeQualCallback("x:abc:1")).toBeNull()
    expect(decodeQualCallback("q:abc")).toBeNull()
    expect(decodeQualCallback("q:abc:-1")).toBeNull()
    expect(decodeQualCallback("q:abc:foo")).toBeNull()
    expect(decodeQualCallback("q::1")).toBeNull()
  })
})

describe("awaiting qualification value", () => {
  it("round-trip", () => {
    const v = awaitingQualificationValue("lm-9")
    expect(v).toBe("qualification:lm-9")
    expect(parseAwaitingQualification(v)).toBe("lm-9")
  })
  it("null ante valores ajenos", () => {
    expect(parseAwaitingQualification(null)).toBeNull()
    expect(parseAwaitingQualification("handoff")).toBeNull()
    expect(parseAwaitingQualification("qualification:")).toBeNull()
  })
})
