import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("@/lib/telegram", () => ({
  sendMessage: vi.fn(() => Promise.resolve({ ok: true })),
}))

import { alertOps } from "./alert"
import { sendMessage } from "@/lib/telegram"

beforeEach(() => {
  vi.clearAllMocks()
})

describe("alertOps", () => {
  it("envía un mensaje con el scope y el error al chat", async () => {
    await alertOps("scope-a", new Error("boom"))
    expect(sendMessage).toHaveBeenCalledTimes(1)
    const [, text] = vi.mocked(sendMessage).mock.calls[0]
    expect(text).toContain("[scope-a]")
    expect(text).toContain("boom")
  })

  it("dedupe: el mismo error en la ventana no se reenvía", async () => {
    await alertOps("scope-dedupe", new Error("repetido"))
    await alertOps("scope-dedupe", new Error("repetido"))
    expect(sendMessage).toHaveBeenCalledTimes(1)
  })

  it("incluye el contexto como pares clave=valor", async () => {
    await alertOps("scope-ctx", new Error("x"), { leadId: "lead-1", fatal: true })
    const [, text] = vi.mocked(sendMessage).mock.calls[0]
    expect(text).toContain("leadId=lead-1")
    expect(text).toContain("fatal=true")
  })

  it("NUNCA lanza aunque sendMessage falle", async () => {
    vi.mocked(sendMessage).mockRejectedValueOnce(new Error("telegram caído"))
    await expect(alertOps("scope-throws", new Error("y"))).resolves.toBeUndefined()
  })

  it("trunca mensajes largos por debajo del límite de Telegram", async () => {
    await alertOps("scope-long", new Error("z".repeat(8000)))
    const [, text] = vi.mocked(sendMessage).mock.calls[0]
    expect(text.length).toBeLessThanOrEqual(4096)
  })
})
