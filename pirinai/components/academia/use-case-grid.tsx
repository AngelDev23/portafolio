"use client"

import { useState, useEffect } from "react"
import type { LucideIcon } from "lucide-react"
import { Home, Building2, Package, Video, User, Sparkles, FileText, Bot, LayoutDashboard, Smartphone, Globe, Cpu } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
import { FullBleedBand, DEV, M, C } from "@/components/academia/glass-kit"

// El icono y la query de búsqueda son fijos por tarjeta; el título y el orden
// se gestionan desde /admin/marketing (tabla use_case_configs) y llegan vía API.
const USE_CASE_META: Record<string, { title: string; query: string; icon: LucideIcon }> = {
  "real-estate": { title: "Videos Inmobiliaria", query: "videos inmobiliaria", icon: Home },
  architecture: { title: "Reels Arquitectura", query: "contenido arquitectura", icon: Building2 },
  "product-model": { title: "Producto en Modelo IA", query: "fotos producto IA", icon: Package },
  ugc: { title: "Anuncios UGC", query: "anuncios UGC", icon: Video },
  avatar: { title: "Avatar de Marca", query: "avatar marca", icon: User },
  influencer: { title: "Influencer IA", query: "influencer IA", icon: Sparkles },
  invoices: { title: "Automatizar Facturas", query: "automatizar facturas", icon: FileText },
  "virtual-employee": { title: "Empleado Virtual", query: "empleado virtual", icon: Bot },
  dashboard: { title: "Dashboard Interno", query: "dashboard herramienta", icon: LayoutDashboard },
  app: { title: "App con IA", query: "crear app IA", icon: Smartphone },
  website: { title: "Web de Negocio", query: "landing page", icon: Globe },
  system: { title: "Sistema IA Negocio", query: "sistema automatizacion", icon: Cpu },
}

const DEFAULT_ORDER = [
  "real-estate", "architecture", "product-model", "ugc", "avatar", "influencer",
  "invoices", "virtual-employee", "dashboard", "app", "website", "system",
]

type GridItem = { id: string; title: string }

const DEFAULT_ITEMS: GridItem[] = DEFAULT_ORDER.map((id) => ({ id, title: USE_CASE_META[id].title }))

interface UseCaseGridProps {
  onSelect: (query: string) => void
}

export function UseCaseGrid({ onSelect }: UseCaseGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [items, setItems] = useState<GridItem[]>(DEFAULT_ITEMS)
  const [videos, setVideos] = useState<Record<string, string | null>>({})

  useEffect(() => {
    fetch("/api/use-case-configs")
      .then((r) => r.json())
      .then((rows) => {
        if (!Array.isArray(rows)) return
        const nextVideos: Record<string, string | null> = {}
        const nextItems: GridItem[] = []
        for (const row of rows) {
          if (!row?.id || !USE_CASE_META[row.id]) continue
          nextVideos[row.id] = row.video_url ?? null
          nextItems.push({ id: row.id, title: row.title ?? USE_CASE_META[row.id].title })
        }
        if (nextItems.length) setItems(nextItems)
        setVideos(nextVideos)
      })
      .catch(() => {})
  }, [])

  return (
    <FullBleedBand label="❯ casos // lo que aprenderás a hacer" scheme="grid" blobs={[M, C, M]}>
      <DevLabel name="UseCaseGrid" />
      {/* muro continuo: sin gap, hairlines internas, marco redondeado */}
      <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item, index) => {
          const meta = USE_CASE_META[item.id]
          const isHovered = hoveredId === item.id
          const Icon = meta.icon
          const videoUrl = videos[item.id] ?? null
          const accent = index % 2 === 0 ? M : C
          const num = `#${String(17 + index).padStart(2, "0")}`

          return (
            <button
              key={item.id}
              onClick={() => onSelect(meta.query)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group relative aspect-[3/2] overflow-hidden border-b border-r border-white/[0.07] bg-[#0c0916] text-left transition-colors duration-300"
            >
              {videoUrl ? (
                <video src={videoUrl} autoPlay muted loop playsInline className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${isHovered ? "opacity-90" : "opacity-40"}`} />
              ) : null}
              <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-300" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${accent}22, transparent 65%)` }} />
              {/* scanline al hover */}
              <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-full h-px opacity-0 transition-all duration-700 group-hover:top-full group-hover:opacity-100" style={{ background: accent, boxShadow: `0 0 10px ${accent}` }} />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0418]/90 via-transparent to-transparent" />
              {DEV && <span className="absolute right-2 top-2 font-mono text-[10px] font-bold tracking-widest text-white/70">{num}</span>}
              <Icon className={`absolute left-2 top-2 size-4 transition-transform duration-300 ${isHovered ? "scale-110" : ""}`} style={{ color: accent }} />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <h3 className="text-left text-sm font-medium text-foreground">{item.title}</h3>
              </div>
            </button>
          )
        })}
      </div>
    </FullBleedBand>
  )
}
