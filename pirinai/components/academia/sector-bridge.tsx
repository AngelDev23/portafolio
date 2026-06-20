"use client"

import { useEffect, useRef, useState } from "react"
import { Building2, Briefcase, Megaphone, type LucideIcon } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
type SectorSlug = "inmobiliarias" | "pymes" | "marketing"

interface Sector {
  /** Identificador estable que matchea sector_media_configs.sector */
  slug: SectorSlug
  icon: LucideIcon
  tag: string
  headline: string
  promise: string
  glowFrom: string
  glowTo: string
  iconBg: string
  iconColor: string
  borderHover: string
  /** Gradient CSS para el placeholder cuando no hay media. */
  mediaPlaceholderGradient: string
  /**
   * Fallback estático opcional para la 1 imagen horizontal del sector.
   * En producción se usa la URL de Blob escrita en sector_media_configs.slot_index=1
   * (admin panel). Este array existe sólo como backup hardcoded.
   */
  media?: (string | null | undefined)[]
}

const SECTORS: Sector[] = [
  {
    slug: "inmobiliarias",
    icon: Building2,
    tag: "Inmobiliarias",
    headline: "Los leads no esperan.",
    promise: "Cualifica, agenda y filtra visitas mientras duermes.",
    glowFrom: "rgba(139, 92, 246, 0.22)",   // violet
    glowTo: "rgba(139, 92, 246, 0.04)",
    iconBg: "bg-violet-500/15",
    iconColor: "text-violet-300",
    borderHover: "group-hover:border-violet-400/40",
    mediaPlaceholderGradient:
      "linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(139, 92, 246, 0.08) 60%, rgba(15, 15, 22, 0.6) 100%)",
    // media: ["/sectors/inmobiliarias-1.jpg", "/sectors/inmobiliarias-2.jpg", "/sectors/inmobiliarias-3.jpg"],
  },
  {
    slug: "pymes",
    icon: Briefcase,
    tag: "PYMEs",
    headline: "Más facturación, menos horas.",
    promise: "Cobra, factura y responde sin contratar.",
    glowFrom: "rgba(16, 185, 129, 0.22)",   // emerald
    glowTo: "rgba(16, 185, 129, 0.04)",
    iconBg: "bg-emerald-500/15",
    iconColor: "text-emerald-300",
    borderHover: "group-hover:border-emerald-400/40",
    mediaPlaceholderGradient:
      "linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.08) 60%, rgba(15, 15, 22, 0.6) 100%)",
    // media: ["/sectors/pymes-1.jpg", "/sectors/pymes-2.jpg", "/sectors/pymes-3.jpg"],
  },
  {
    slug: "marketing",
    icon: Megaphone,
    tag: "Marketing & agencias",
    headline: "Producción a escala.",
    promise: "Contenido, ads y campañas sin sumar freelancers.",
    glowFrom: "rgba(236, 72, 153, 0.22)",   // pink
    glowTo: "rgba(236, 72, 153, 0.04)",
    iconBg: "bg-pink-500/15",
    iconColor: "text-pink-300",
    borderHover: "group-hover:border-pink-400/40",
    mediaPlaceholderGradient:
      "linear-gradient(135deg, rgba(236, 72, 153, 0.25) 0%, rgba(236, 72, 153, 0.08) 60%, rgba(15, 15, 22, 0.6) 100%)",
    // media: ["/sectors/marketing-1.jpg", "/sectors/marketing-2.jpg", "/sectors/marketing-3.jpg"],
  },
]

// Polígono diagonal arriba (corte de papel) — laterales y base rectos.
const MEDIA_CLIP = "polygon(0 22%, 100% 0%, 100% 100%, 0 100%)"

type MediaBySector = Record<SectorSlug, (string | null)[]>

export function SectorBridge() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [mediaBySector, setMediaBySector] = useState<MediaBySector>({
    inmobiliarias: [null, null, null],
    pymes: [null, null, null],
    marketing: [null, null, null],
  })

  useEffect(() => {
    let cancelled = false
    fetch("/api/sector-media")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: MediaBySector | null) => {
        if (!data || cancelled) return
        setMediaBySector({
          inmobiliarias: data.inmobiliarias ?? [null, null, null],
          pymes: data.pymes ?? [null, null, null],
          marketing: data.marketing ?? [null, null, null],
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) {
      setRevealed(true)
      return
    }
    const el = containerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setRevealed(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef} className="relative mb-14 sm:mb-20">
      <DevLabel name="SectorBridge" />
      <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-[0.32em] text-foreground/45 sm:text-xs">
        Aterrizando
      </p>
      <h3 className="mb-10 text-balance text-center text-xl font-bold tracking-tight text-foreground sm:mb-12 sm:text-2xl lg:text-3xl">
        Para los sectores que viven con un negocio real.
      </h3>

      <div className="grid gap-5 md:grid-cols-3 md:gap-6">
        {SECTORS.map((s, i) => {
          const Icon = s.icon
          return (
            <article
              key={s.tag}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-foreground/[0.025] p-6 backdrop-blur-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:bg-foreground/[0.05] sm:p-7 ${s.borderHover}`}
              style={{
                opacity: revealed ? 1 : 0,
                transform: revealed
                  ? "translateY(0)"
                  : "translateY(18px)",
                transition:
                  "opacity 700ms ease-out, transform 700ms ease-out, background-color 500ms, border-color 500ms",
                transitionDelay: revealed ? `${i * 110}ms` : "0ms",
              }}
            >
              {/* Glow on hover */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(120% 110% at 50% 0%, ${s.glowFrom}, ${s.glowTo} 50%, transparent 75%)`,
                }}
              />
              {/* Top accent line on hover */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-6 top-0 h-px scale-x-0 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:scale-x-100 sm:inset-x-7"
              />

              <div className="relative">
                <div
                  className={`mb-6 inline-flex size-12 items-center justify-center rounded-xl ${s.iconBg} transition-transform duration-500 group-hover:scale-110`}
                >
                  <Icon className={`size-6 ${s.iconColor}`} strokeWidth={1.5} />
                </div>

                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/55">
                  {s.tag}
                </p>

                <h4 className="mb-3 text-balance text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl">
                  {s.headline}
                </h4>

                <p className="text-sm leading-relaxed text-foreground/70 sm:text-[0.95rem]">
                  {s.promise}
                </p>
              </div>

              {/* Media plate — 1 imagen horizontal (16:9) con corte diagonal arriba */}
              <div className="relative -mx-6 -mb-6 mt-6 sm:-mx-7 sm:-mb-7 sm:mt-7">
                <div
                  className="relative overflow-hidden"
                  style={{ clipPath: MEDIA_CLIP }}
                >
                  {(() => {
                    // DB precedencia → fallback estático → null = placeholder.
                    const fromDb = mediaBySector[s.slug]?.[0]
                    const fromStatic = s.media?.[0]
                    const media = fromDb ?? fromStatic ?? null
                    return (
                      <MediaSlot
                        media={media}
                        gradient={s.mediaPlaceholderGradient}
                      />
                    )
                  })()}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Connector hacia el terminal */}
      <div
        className="mt-10 flex flex-col items-center gap-3 sm:mt-14"
        aria-hidden
      >
        <span className="block h-12 w-px bg-gradient-to-b from-transparent via-foreground/25 to-foreground/45" />
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-foreground/45">
          Así lo construimos
        </p>
      </div>
    </div>
  )
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(url)
}

function MediaSlot({
  media,
  gradient,
}: {
  media: string | null | undefined
  gradient: string
}) {
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black/20">
      {media ? (
        isVideoUrl(media) ? (
          <video
            src={media}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={media}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        )
      ) : (
        <div aria-hidden className="absolute inset-0" style={{ background: gradient }}>
          {/* Label centro-inferior derecha */}
          <span className="absolute bottom-3 right-4 font-mono text-[9px] font-bold uppercase tracking-[0.28em] text-foreground/35 sm:text-[10px]">
            Media slot
          </span>
        </div>
      )}
    </div>
  )
}
