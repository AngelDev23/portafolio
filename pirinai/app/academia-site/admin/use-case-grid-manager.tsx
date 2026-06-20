"use client"

import { useState, useTransition } from "react"
import { ArrowDown, ArrowUp, Check, Loader2 } from "lucide-react"
import { UseCaseVideoSlot } from "./use-case-video-slot"
import { saveUseCaseOrder, saveUseCaseText } from "./actions"

export type UseCaseItem = {
  id: string
  title: string
  video_url: string | null
}

function arrayMove<T>(arr: T[], from: number, to: number): T[] {
  const next = arr.slice()
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

function TitleEditor({ id, initial }: { id: string; initial: string }) {
  const [value, setValue] = useState(initial)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const dirty = value.trim() !== initial.trim()

  function save() {
    setError(null)
    setSaved(false)
    startTransition(async () => {
      const res = await saveUseCaseText(id, value)
      if (res?.error) {
        setError(res.error)
        return
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    })
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <input
          value={value}
          maxLength={60}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              if (dirty && !pending) save()
            }
          }}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-background/60 px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-sky-400/50"
          placeholder="Título de la tarjeta"
        />
        <button
          type="button"
          onClick={save}
          disabled={!dirty || pending}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-400/15 px-2.5 py-1.5 text-[11px] font-semibold text-sky-200 transition-all hover:bg-sky-400/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? (
            <Loader2 className="size-3 animate-spin" />
          ) : saved ? (
            <Check className="size-3 text-emerald-300" />
          ) : null}
          {saved ? "Guardado" : "Guardar"}
        </button>
      </div>
      {error && <p className="text-[10px] text-red-300">{error}</p>}
    </div>
  )
}

export function UseCaseGridManager({ configs }: { configs: UseCaseItem[] }) {
  const [items, setItems] = useState<UseCaseItem[]>(configs)
  const [savingOrder, setSavingOrder] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)

  async function persistOrder(next: UseCaseItem[]) {
    const previous = items
    setItems(next)
    setSavingOrder(true)
    setOrderError(null)
    const res = await saveUseCaseOrder(next.map((i) => i.id))
    setSavingOrder(false)
    if (res?.error) {
      setOrderError(res.error)
      setItems(previous) // revierte si falla
    }
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= items.length) return
    void persistOrder(arrayMove(items, index, target))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        <span>Usa las flechas para reordenar las tarjetas y edita el título de cada una.</span>
        {savingOrder && (
          <span className="inline-flex items-center gap-1 text-sky-300">
            <Loader2 className="size-3 animate-spin" /> guardando orden…
          </span>
        )}
      </div>
      {orderError && <p className="text-xs text-red-300">{orderError}</p>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item, index) => (
          <div key={item.id} className="space-y-2 rounded-xl border border-white/10 bg-background/40 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-muted-foreground/70">
                #{String(index + 1).padStart(2, "0")} · {item.id}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0 || savingOrder}
                  aria-label="Subir"
                  className="rounded-md border border-white/10 bg-white/5 p-1 text-foreground/80 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1 || savingOrder}
                  aria-label="Bajar"
                  className="rounded-md border border-white/10 bg-white/5 p-1 text-foreground/80 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowDown className="size-3.5" />
                </button>
              </div>
            </div>

            <TitleEditor id={item.id} initial={item.title} />

            <UseCaseVideoSlot useCaseId={item.id} label="Vídeo de fondo" currentUrl={item.video_url} />
          </div>
        ))}
      </div>
    </div>
  )
}
