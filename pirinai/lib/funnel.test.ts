import { describe, it, expect, vi, beforeEach } from "vitest"

// Telegram: mockeado para asertar envíos sin tocar la red.
vi.mock("@/lib/telegram", () => ({
  sendMessage: vi.fn(() => Promise.resolve({ ok: true })),
  getChannelInviteUrl: vi.fn(() => "https://t.me/canal"),
}))
// admin: funnel.ts lo importa solo para tipos; lo neutralizamos para no leer env.
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }))

import {
  enrollInSequence,
  endSequence,
  ascendOnPurchase,
  recoverLimbo,
  checkoutLinkForSequence,
} from "./funnel"
import { sendMessage, getChannelInviteUrl } from "@/lib/telegram"

// ── Mock encadenable del query builder de Supabase ───────────────────────────
type State = {
  table: string
  single: boolean
  select?: string
  update?: Record<string, unknown>
  insert?: Record<string, unknown>
  filters: Array<{ m: string; args: unknown[] }>
}
type Responder = (s: State) => { data: unknown; error?: unknown }

function makeSupabase(responder: Responder) {
  const calls: State[] = []
  function from(table: string) {
    const state: State = { table, single: false, filters: [] }
    const resolve = () => {
      calls.push(state)
      return responder(state)
    }
    const b: Record<string, unknown> = {
      select: (c?: string) => ((state.select = c), b),
      insert: (v: Record<string, unknown>) => ((state.insert = v), b),
      update: (v: Record<string, unknown>) => ((state.update = v), b),
      eq: (...a: unknown[]) => (state.filters.push({ m: "eq", args: a }), b),
      neq: (...a: unknown[]) => (state.filters.push({ m: "neq", args: a }), b),
      in: (...a: unknown[]) => (state.filters.push({ m: "in", args: a }), b),
      is: (...a: unknown[]) => (state.filters.push({ m: "is", args: a }), b),
      lt: (...a: unknown[]) => (state.filters.push({ m: "lt", args: a }), b),
      gte: (...a: unknown[]) => (state.filters.push({ m: "gte", args: a }), b),
      not: (...a: unknown[]) => (state.filters.push({ m: "not", args: a }), b),
      limit: (...a: unknown[]) => (state.filters.push({ m: "limit", args: a }), b),
      order: (...a: unknown[]) => (state.filters.push({ m: "order", args: a }), b),
      maybeSingle: () => Promise.resolve(((state.single = true), resolve())),
      then: (onF: (v: unknown) => unknown, onR?: (e: unknown) => unknown) =>
        Promise.resolve(resolve()).then(onF, onR),
    }
    return b
  }
  // cast laxo: el mock no implementa el tipo completo de AdminClient.
  return { db: { from } as never, calls }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(getChannelInviteUrl).mockReturnValue("https://t.me/canal")
})

describe("enrollInSequence", () => {
  it("inscribe en 'active', step 0 y programa el primer mensaje desde delay_minutes", async () => {
    const { db, calls } = makeSupabase((s) => {
      if (s.table === "sequence_messages") return { data: { delay_minutes: 10 } }
      return { data: null }
    })
    await enrollInSequence(db, "lead-1", "seq-1")

    const upd = calls.find((c) => c.table === "leads" && c.update)
    expect(upd?.update).toMatchObject({ status: "active", sequence_step: 0, sequence_id: "seq-1" })
    expect(typeof upd?.update?.next_message_at).toBe("string")
    // no pisa compradores/clientes
    const neqs = upd?.filters.filter((f) => f.m === "neq").map((f) => f.args[1])
    expect(neqs).toEqual(expect.arrayContaining(["buyer", "customer"]))
  })

  it("next_message_at = null si la secuencia no tiene paso 1", async () => {
    const { db, calls } = makeSupabase((s) =>
      s.table === "sequence_messages" ? { data: null } : { data: null },
    )
    await enrollInSequence(db, "lead-1", "seq-vacia")
    const upd = calls.find((c) => c.table === "leads" && c.update)
    expect(upd?.update?.next_message_at).toBeNull()
  })
})

describe("endSequence (idempotente, anti-limbo)", () => {
  it("pasa a 'nurturing', limpia next_message_at y entrega el canal", async () => {
    const { db, calls } = makeSupabase((s) => {
      if (s.table === "leads") return { data: [{ telegram_id: 555 }] }
      return { data: null }
    })
    await endSequence(db, "lead-1")

    const upd = calls.find((c) => c.table === "leads" && c.update)
    expect(upd?.update).toEqual({ status: "nurturing", next_message_at: null })
    // filtro transicional que da idempotencia
    expect(upd?.filters.some((f) => f.m === "not")).toBe(true)
    expect(sendMessage).toHaveBeenCalledTimes(1)
    expect(calls.some((c) => c.table === "funnel_events" && c.insert)).toBe(true)
  })

  it("idempotente: si el update no afecta filas, NO envía mensaje", async () => {
    const { db } = makeSupabase((s) =>
      s.table === "leads" ? { data: [] } : { data: null },
    )
    await endSequence(db, "lead-ya-nurturing")
    expect(sendMessage).not.toHaveBeenCalled()
  })

  it("sin canal configurado no envía mensaje", async () => {
    vi.mocked(getChannelInviteUrl).mockReturnValue(null)
    const { db } = makeSupabase((s) =>
      s.table === "leads" ? { data: [{ telegram_id: 1 }] } : { data: null },
    )
    await endSequence(db, "lead-1")
    expect(sendMessage).not.toHaveBeenCalled()
  })
})

describe("ascendOnPurchase", () => {
  it("sin siguiente peldaño → 'customer' + entrega canal", async () => {
    const { db, calls } = makeSupabase((s) => {
      if (s.table === "offers") return { data: { next_offer_id: null } }
      if (s.table === "leads") return { data: [{ telegram_id: 9 }] }
      return { data: null }
    })
    await ascendOnPurchase(db, "lead-1", "offer-1")
    const upd = calls.find((c) => c.table === "leads" && c.update)
    expect(upd?.update).toMatchObject({ status: "customer", next_message_at: null })
    expect(sendMessage).toHaveBeenCalledTimes(1)
  })

  it("siguiente peldaño CON secuencia → re-inscribe en 'active'", async () => {
    const { db, calls } = makeSupabase((s) => {
      if (s.table === "offers" && s.select === "next_offer_id")
        return { data: { next_offer_id: "offer-2" } }
      if (s.table === "offers" && s.select === "sequence_id")
        return { data: { sequence_id: "seq-2" } }
      if (s.table === "sequence_messages") return { data: { delay_minutes: 5 } }
      return { data: null }
    })
    await ascendOnPurchase(db, "lead-1", "offer-1")
    const upd = calls.find((c) => c.table === "leads" && c.update)
    expect(upd?.update).toMatchObject({
      status: "active",
      sequence_step: 0,
      sequence_id: "seq-2",
      current_offer_id: "offer-2",
    })
  })

  it("siguiente peldaño SIN secuencia → 'customer' con current_offer_id", async () => {
    const { db, calls } = makeSupabase((s) => {
      if (s.table === "offers" && s.select === "next_offer_id")
        return { data: { next_offer_id: "offer-2" } }
      if (s.table === "offers" && s.select === "sequence_id")
        return { data: { sequence_id: null } }
      return { data: null }
    })
    await ascendOnPurchase(db, "lead-1", "offer-1")
    const upd = calls.find((c) => c.table === "leads" && c.update)
    expect(upd?.update).toMatchObject({ status: "customer", current_offer_id: "offer-2" })
  })
})

describe("recoverLimbo (watchdog)", () => {
  it("re-encola los que tienen secuencia y manda al canal los que no; devuelve el conteo", async () => {
    const stuck = [
      { id: "a", sequence_id: "seq-1" },
      { id: "b", sequence_id: null },
    ]
    const { db, calls } = makeSupabase((s) => {
      if (s.table === "leads" && s.select?.includes("id")) return { data: stuck }
      return { data: null }
    })
    const n = await recoverLimbo(db, 48)
    expect(n).toBe(2)

    const updates = calls.filter((c) => c.table === "leads" && c.update)
    expect(updates.some((u) => u.update?.status === "active")).toBe(true)
    expect(updates.some((u) => u.update?.status === "nurturing")).toBe(true)
    const events = calls.filter((c) => c.table === "funnel_events" && c.insert)
    expect(events).toHaveLength(2)
  })

  it("devuelve 0 si no hay leads atascados", async () => {
    const { db } = makeSupabase((s) =>
      s.table === "leads" && s.select?.includes("id") ? { data: [] } : { data: null },
    )
    expect(await recoverLimbo(db)).toBe(0)
  })
})

describe("checkoutLinkForSequence", () => {
  it("añade client_reference_id=<lead>__<offer> con ? cuando la url no tiene query", async () => {
    const { db } = makeSupabase((s) =>
      s.table === "offers"
        ? { data: { id: "offer-1", checkout_url: "https://pay/x" } }
        : { data: null },
    )
    const link = await checkoutLinkForSequence(db, "seq-1", "lead-1")
    expect(link).toBe("https://pay/x?client_reference_id=lead-1__offer-1")
  })

  it("usa & si la url ya tiene query", async () => {
    const { db } = makeSupabase((s) =>
      s.table === "offers"
        ? { data: { id: "o2", checkout_url: "https://pay/x?a=1" } }
        : { data: null },
    )
    const link = await checkoutLinkForSequence(db, "seq-1", "lead-1")
    expect(link).toBe("https://pay/x?a=1&client_reference_id=lead-1__o2")
  })

  it("null si no hay offer activa con checkout_url", async () => {
    const { db } = makeSupabase(() => ({ data: null }))
    expect(await checkoutLinkForSequence(db, "seq-1", "lead-1")).toBeNull()
  })
})
