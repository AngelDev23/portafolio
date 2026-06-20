import { describe, it, expect, vi, beforeEach } from "vitest"

// Holder mutable para inyectar el cliente mock por test (la factoría de vi.mock
// se hoistea y no puede capturar variables de scope del test directamente).
const h = vi.hoisted(() => ({ db: null as unknown }))

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => h.db }))
vi.mock("@/lib/telegram", () => ({
  sendMessage: vi.fn(() => Promise.resolve({ ok: true })),
  getChannelInviteUrl: vi.fn(() => null),
}))
vi.mock("@/lib/funnel", () => ({
  endSequence: vi.fn(() => Promise.resolve()),
  recoverLimbo: vi.fn(() => Promise.resolve(0)),
  checkoutLinkForSequence: vi.fn(() => Promise.resolve(null)),
}))
vi.mock("@/lib/alert", () => ({ alertOps: vi.fn(() => Promise.resolve()) }))

import { GET } from "./route"
import { sendMessage } from "@/lib/telegram"

type State = {
  table: string
  select?: string
  update?: Record<string, unknown>
  insert?: Record<string, unknown>
}
function makeDb(responder: (s: State) => { data: unknown }) {
  function from(table: string) {
    const state: State = { table }
    const resolve = () => responder(state)
    const b: Record<string, unknown> = {
      select: (c?: string) => ((state.select = c), b),
      insert: (v: Record<string, unknown>) => ((state.insert = v), b),
      update: (v: Record<string, unknown>) => ((state.update = v), b),
      eq: () => b,
      neq: () => b,
      not: () => b,
      lte: () => b,
      limit: () => b,
      maybeSingle: () => Promise.resolve(resolve()),
      then: (onF: (v: unknown) => unknown, onR?: (e: unknown) => unknown) =>
        Promise.resolve(resolve()).then(onF, onR),
    }
    return b
  }
  return { from }
}

const DUE_LEAD = {
  id: "lead-1",
  telegram_id: 123,
  sequence_id: "seq-1",
  sequence_step: 0,
}

function req() {
  return new Request("https://x/api/cron/sequence")
}

beforeEach(() => {
  vi.clearAllMocks()
  delete process.env.CRON_SECRET // sin secret el guard se salta en test
})

describe("cron/sequence — claim atómico anti-doble-envío", () => {
  it("envía cuando el claim gana (devuelve la fila)", async () => {
    h.db = makeDb((s) => {
      if (s.table === "leads" && s.update && s.select === "id") return { data: [{ id: "lead-1" }] }
      if (s.table === "leads" && !s.update && s.select?.includes("telegram_id"))
        return { data: [DUE_LEAD] }
      if (s.table === "sequence_messages" && s.select === "body, buttons")
        return { data: { body: "hola", buttons: null } }
      return { data: null } // following=null → último paso; updates/inserts
    })

    const res = await GET(req())
    expect(res.status).toBe(200)
    expect(sendMessage).toHaveBeenCalledTimes(1)
  })

  it("NO envía cuando otra ejecución ya reclamó el lead (claim devuelve 0 filas)", async () => {
    h.db = makeDb((s) => {
      if (s.table === "leads" && s.update && s.select === "id") return { data: [] } // carrera perdida
      if (s.table === "leads" && !s.update && s.select?.includes("telegram_id"))
        return { data: [DUE_LEAD] }
      if (s.table === "sequence_messages" && s.select === "body, buttons")
        return { data: { body: "hola", buttons: null } }
      return { data: null }
    })

    const res = await GET(req())
    expect(res.status).toBe(200)
    expect(sendMessage).not.toHaveBeenCalled()
  })
})
