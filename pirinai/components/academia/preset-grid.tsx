"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import type { ToolPreset } from "@/lib/tools/types"
import { PresetCard } from "@/components/academia/preset-card"
import { loadMorePresets } from "@/app/academia-site/tools/[tool-slug]/actions"

const ROWS_PER_BATCH = 2

/** Lee el nº de columnas reales del grid desde su computed style. */
function countColumns(grid: HTMLElement | null): number {
  if (!grid) return 2
  const tpl = getComputedStyle(grid).gridTemplateColumns
  if (!tpl || tpl === "none") return 2
  const n = tpl.split(" ").filter(Boolean).length
  return n > 0 ? n : 2
}

/**
 * Grid de presets con autoload por scroll, en tandas de 2 FILAS reales
 * (columnas × 2 según el viewport: 4 en móvil, 6 en tablet, 10 en
 * desktop). La primera tanda llega por SSR; las siguientes se piden al
 * server action cuando el centinela entra en viewport. Recalcula las
 * columnas al redimensionar.
 */
export function PresetGrid({
  toolSlug,
  initialPresets,
  initialHasMore,
  isAdmin,
}: {
  toolSlug: string
  initialPresets: ToolPreset[]
  initialHasMore: boolean
  isAdmin: boolean
}) {
  // SSR y primer render cliente deben coincidir → usamos el batch
  // mobile-first (2 columnas × 2 filas = 4). En desktop el efecto de
  // medición sube al instante desde lo ya cargado (sin fetch).
  const initialVisible = Math.min(initialPresets.length, 2 * ROWS_PER_BATCH)
  const [presets, setPresets] = useState<ToolPreset[]>(initialPresets)
  const [visibleCount, setVisibleCount] = useState(initialVisible)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [loading, setLoading] = useState(false)

  const gridRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const columnsRef = useRef(2)
  // Refs espejo para leer estado fresco dentro de callbacks sin recrearlos.
  const loadingRef = useRef(false)
  const hasMoreRef = useRef(initialHasMore)
  const presetsRef = useRef(initialPresets)
  const visibleRef = useRef(initialVisible)
  presetsRef.current = presets
  visibleRef.current = visibleCount

  // Columnas iniciales + recálculo en resize. Al medir, ajustamos la
  // tanda visible a un múltiplo de columnas (mínimo 2 filas) para que
  // nunca queden filas a medias.
  useEffect(() => {
    function measure() {
      const cols = countColumns(gridRef.current)
      columnsRef.current = cols
      const batch = cols * ROWS_PER_BATCH
      setVisibleCount((prev) => {
        const next = Math.max(batch, Math.ceil(prev / cols) * cols)
        return Math.min(next, presetsRef.current.length || next)
      })
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [])

  // Avanza 2 filas: si la siguiente tanda visible supera lo ya cargado y
  // quedan más en BD, primero trae del server; si no, solo revela.
  const advance = useCallback(async () => {
    if (loadingRef.current) return
    const cols = columnsRef.current
    const step = cols * ROWS_PER_BATCH
    const target = visibleRef.current + step

    if (target <= presetsRef.current.length) {
      setVisibleCount(target)
      return
    }
    if (!hasMoreRef.current) {
      // No hay más en BD: revela lo que reste (por si quedaba cola).
      if (visibleRef.current < presetsRef.current.length) {
        setVisibleCount(presetsRef.current.length)
      }
      return
    }

    loadingRef.current = true
    setLoading(true)
    try {
      const need = target - presetsRef.current.length
      const res = await loadMorePresets(toolSlug, presetsRef.current.length, need)
      setPresets((prev) => {
        const seen = new Set(prev.map((p) => p.slug))
        const fresh = res.presets.filter((p) => !seen.has(p.slug))
        return [...prev, ...fresh]
      })
      setHasMore(res.hasMore)
      hasMoreRef.current = res.hasMore
      setVisibleCount(target)
    } catch {
      setHasMore(false)
      hasMoreRef.current = false
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [toolSlug])

  // Centinela: dispara advance() al acercarse al fondo.
  useEffect(() => {
    const node = sentinelRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void advance()
      },
      { rootMargin: "300px 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [advance])

  const shown = presets.slice(0, visibleCount)
  // Quedan cosas por mostrar si no hemos revelado todo lo cargado o si
  // aún hay más en BD.
  const more = visibleCount < presets.length || hasMore

  return (
    <>
      <div
        ref={gridRef}
        className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {shown.map((preset) => (
          <PresetCard
            key={preset.slug}
            preset={preset}
            toolSlug={toolSlug}
            isAdmin={isAdmin}
          />
        ))}
      </div>

      {more && (
        <div ref={sentinelRef} className="flex items-center justify-center py-10">
          {loading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground/45">
              <Loader2 className="size-4 animate-spin" />
              Cargando más…
            </span>
          )}
        </div>
      )}
    </>
  )
}
