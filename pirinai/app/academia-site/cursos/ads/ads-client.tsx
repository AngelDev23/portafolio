"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import type { CarouselApi } from "@/components/ui/carousel"
import { ArrowLeft, Megaphone, Home, Package, User, CheckCircle2, Play } from "lucide-react"
import { CourseBenefits } from "@/components/academia/course-benefits"
import { DepositModal } from "@/components/academia/deposit-modal"
import { DojoChallenge } from "@/components/academia/dojo-challenge"
import { FloatingCTA } from "@/components/academia/floating-cta"
import { getAcademyCoursesHref } from "@/lib/academy-url"
import type { CoursePreviewData } from "@/lib/academy-types"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

/** Fallback spec videos (YouTube or hardcoded blob) when admin has not uploaded. */
const FALLBACK_SPEC_AVATARS_MP4 =
  "https://gr1j4fdn7fp2vamm.public.blob.vercel-storage.com/hf_20260405_230728_07bcf7a4-78ad-4647-ab4b-cb7134941fae.mp4"

type SpecVideo =
  | { kind: "youtube"; id: string }
  | { kind: "mp4"; src: string }
  | { kind: "placeholder" }

const SPEC_FALLBACKS: Record<"realestate" | "ecommerce" | "avatars", SpecVideo> = {
  realestate: { kind: "youtube", id: "jfKfPfyJRdk" },
  ecommerce: { kind: "youtube", id: "dQw4w9WgXcQ" },
  avatars: { kind: "mp4", src: FALLBACK_SPEC_AVATARS_MP4 },
}

type SpecId = "realestate" | "ecommerce" | "avatars"

const specializations: { id: SpecId; name: string; icon: typeof Home; items: string[] }[] = [
  {
    id: "realestate",
    name: "Inmobiliaria y desarrollo",
    icon: Home,
    items: [
      "Videos inmobiliarios",
      "Visuales de arquitectura",
      "Promoción de propiedades",
      "Campañas de promotoras",
      "Visuales de construcción",
    ],
  },
  {
    id: "ecommerce",
    name: "Producto, ecommerce y marcas",
    icon: Package,
    items: [
      "Anuncios de producto Shopify",
      "Creativos estilo UGC",
      "Visuales producto-en-mano con modelos IA",
      "Belleza, moda, gadgets, accesorios",
      "Producción de ads para ecommerce",
    ],
  },
  {
    id: "avatars",
    name: "Avatares comerciales e influencers IA",
    icon: User,
    items: [
      "Avatares de negocio",
      "Presentadores virtuales",
      "Portavoces IA",
      "Contenido de marca estilo influencer",
      "Caras digitales para publicidad",
    ],
  },
]

function YoutubeHorizontalEmbed({ videoId, title, className }: { videoId: string; title: string; className?: string }) {
  const src = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`
  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-foreground/10 bg-black shadow-lg ${className ?? ""}`}>
      <div className="relative aspect-video w-full">
        <iframe
          title={title}
          src={src}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
    </div>
  )
}

function Mp4HorizontalVideo({ src, title, className }: { src: string; title: string; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    let cancelled = false
    const primeFirstFrame = () => {
      if (cancelled || !v) return
      try {
        if (v.readyState < HTMLMediaElement.HAVE_METADATA) return
        const dur = v.duration
        const t = dur && Number.isFinite(dur) && dur > 0 ? Math.min(0.08, dur * 0.001) : 0.05
        v.currentTime = t
      } catch { /* ignore */ }
    }
    const onReady = () => primeFirstFrame()
    v.addEventListener("loadedmetadata", onReady)
    v.addEventListener("loadeddata", onReady)
    v.addEventListener("canplay", onReady)
    const retry = window.setTimeout(primeFirstFrame, 400)
    return () => {
      cancelled = true
      window.clearTimeout(retry)
      v.removeEventListener("loadedmetadata", onReady)
      v.removeEventListener("loadeddata", onReady)
      v.removeEventListener("canplay", onReady)
    }
  }, [src])

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-foreground/10 bg-zinc-900 shadow-lg ${className ?? ""}`}>
      <div className="relative aspect-video w-full">
        <video
          ref={videoRef}
          key={src}
          title={title}
          src={src}
          controls
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
  )
}

function VideoPlaceholder16x9({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-dashed border-foreground/20 bg-foreground/[0.03] shadow-lg ${className ?? ""}`}>
      <div className="relative aspect-video w-full flex flex-col items-center justify-center gap-3">
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-foreground/8 border border-foreground/10">
          <Play className="w-7 h-7 text-muted-foreground/60 ml-1" />
        </div>
        <p className="text-xs text-muted-foreground/60">{label ?? "Vídeo próximamente"}</p>
      </div>
    </div>
  )
}

function IntroCarouselVideo({
  src,
  title,
  className,
  videoRef,
}: {
  src: string
  title: string
  className?: string
  videoRef: (el: HTMLVideoElement | null) => void
}) {
  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-foreground/10 bg-zinc-950 shadow-lg ${className ?? ""}`}>
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[220px] md:max-w-[260px] max-h-[min(70vh,520px)]">
        <video
          ref={videoRef}
          src={src}
          title={title}
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
  )
}

function VideoPlaceholder9x16({ className }: { className?: string }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-dashed border-foreground/20 bg-foreground/[0.03] ${className ?? ""}`}>
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[220px] md:max-w-[260px] max-h-[min(70vh,520px)] flex flex-col items-center justify-center gap-2">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-foreground/8 border border-foreground/10">
          <Play className="w-5 h-5 text-muted-foreground/50 ml-0.5" />
        </div>
        <p className="text-[10px] text-muted-foreground/50 text-center px-2">Vídeo próximamente</p>
      </div>
    </div>
  )
}

function SpecializationVideo({ spec, specId, dbUrl }: { spec: { name: string }; specId: SpecId; dbUrl: string | null }) {
  const title = `Vídeo Ads — ${spec.name}`

  if (dbUrl) {
    return <Mp4HorizontalVideo src={dbUrl} title={title} className="w-full max-w-3xl mx-auto" />
  }

  const fallback = SPEC_FALLBACKS[specId]
  if (fallback.kind === "placeholder") {
    return <VideoPlaceholder16x9 label="Vídeo próximamente" className="w-full max-w-3xl mx-auto" />
  }
  if (fallback.kind === "mp4") {
    return <Mp4HorizontalVideo src={fallback.src} title={title} className="w-full max-w-3xl mx-auto" />
  }
  return <YoutubeHorizontalEmbed videoId={fallback.id} title={title} className="w-full max-w-3xl mx-auto" />
}

interface AdsClientProps {
  previewData: CoursePreviewData | null
}

export function AdsClient({ previewData }: AdsClientProps) {
  const [selectedSpecId, setSelectedSpecId] = useState<SpecId | null>(null)
  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null)
  const [showModal, setShowModal] = useState(false)
  const introVideoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const videoSectionRef = useRef<HTMLDivElement>(null)

  const selectedSpec = specializations.find((s) => s.id === selectedSpecId)

  const shorts = [
    previewData?.preview_short_1_url ?? null,
    previewData?.preview_short_2_url ?? null,
    previewData?.preview_short_3_url ?? null,
  ]
  const hasAnyShort = shorts.some(Boolean)

  useEffect(() => {
    if (!carouselApi) return
    const syncPlayback = () => {
      const idx = carouselApi.selectedScrollSnap()
      introVideoRefs.current.forEach((el, i) => {
        if (!el) return
        if (i === idx) {
          el.muted = true
          void el.play().catch(() => {})
        } else {
          el.pause()
          try { el.currentTime = 0 } catch { /* ignore */ }
        }
      })
    }
    carouselApi.on("select", syncPlayback)
    carouselApi.on("reInit", syncPlayback)
    const t = window.setTimeout(syncPlayback, 50)
    return () => {
      window.clearTimeout(t)
      carouselApi.off("select", syncPlayback)
      carouselApi.off("reInit", syncPlayback)
    }
  }, [carouselApi])

  const scrollToVideo = useCallback(() => {
    videoSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  useEffect(() => {
    if (selectedSpecId) {
      const t = window.setTimeout(scrollToVideo, 150)
      return () => window.clearTimeout(t)
    }
  }, [selectedSpecId, scrollToVideo])

  return (
    <div className="px-4">
      <FloatingCTA onCTAClick={() => setShowModal(true)} />
      <DepositModal isOpen={showModal} onClose={() => setShowModal(false)} />

      <div className="w-full max-w-4xl mx-auto mb-8">
        <Link
          href={getAcademyCoursesHref()}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a cursos
        </Link>
      </div>

      {/* Hero */}
      <div className="w-full max-w-4xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/15 mb-6">
          <Megaphone className="w-8 h-8 text-accent" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
          Crea Ads con IA
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Aprende a crear contenido comercial, creativos de anuncios y assets visuales de venta con IA,
          usando un stack filtrado y workflows prácticos por nicho.
        </p>
      </div>

      {/* Carrusel: shorts verticales */}
      <section className="w-full max-w-4xl mx-auto mb-16">
        <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-2">
          Vistazos rápidos
        </h2>
        <p className="text-center text-sm text-muted-foreground mb-8 max-w-lg mx-auto">
          Tres shorts verticales: se reproducen solos (sin sonido). Desliza o usa las flechas.
        </p>

        <div className="relative px-10 md:px-14">
          <Carousel
            setApi={setCarouselApi}
            opts={{ align: "start", loop: true }}
            className="w-full"
          >
            <CarouselContent className="-ml-3 md:-ml-4">
              {shorts.map((src, index) => (
                <CarouselItem
                  key={index}
                  className="pl-3 md:pl-4 basis-[88%] sm:basis-1/2 md:basis-1/3"
                >
                  <div className="flex flex-col items-center gap-2">
                    {src ? (
                      <IntroCarouselVideo
                        src={src}
                        title={`Vistazo ${index + 1}`}
                        videoRef={(el) => { introVideoRefs.current[index] = el }}
                        className="w-full"
                      />
                    ) : (
                      <VideoPlaceholder9x16 className="w-full" />
                    )}
                    <span className="text-xs text-muted-foreground">Vistazo {index + 1}</span>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious
              variant="outline"
              className="left-0 md:-left-2 border-foreground/20 bg-background/80 backdrop-blur-sm"
            />
            <CarouselNext
              variant="outline"
              className="right-0 md:-right-2 border-foreground/20 bg-background/80 backdrop-blur-sm"
            />
          </Carousel>
        </div>
      </section>

      {/* Especialidades */}
      <section className="w-full max-w-4xl mx-auto mb-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-2 tracking-tight">
            Elige tu especialización
          </h2>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            Alguien de inmobiliaria no necesita estudiar ecommerce. Alguien de ecommerce no necesita
            estudiar inmobiliaria.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {specializations.map((spec, index) => {
            const Icon = spec.icon
            const isSelected = selectedSpecId === spec.id
            return (
              <button
                type="button"
                key={spec.id}
                onClick={() => setSelectedSpecId(spec.id)}
                className={`text-left rounded-2xl p-6 bg-foreground/5 border transition-all duration-300 hover:border-accent/30 hover:bg-foreground/8 animate-fade-in-up focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                  isSelected
                    ? "border-accent ring-2 ring-accent/40 shadow-lg shadow-accent/10"
                    : "border-foreground/5"
                }`}
                style={{ animationDelay: `${index * 80}ms` }}
                aria-pressed={isSelected}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-accent" />
                  </div>
                  <h3 className="font-semibold text-foreground text-sm">{spec.name}</h3>
                </div>
                <div className="space-y-2">
                  {spec.items.map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent/60 mt-0.5 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Vídeo principal según especialidad */}
      <section ref={videoSectionRef} className="w-full max-w-3xl mx-auto mb-16 scroll-mt-24" aria-live="polite">
        {selectedSpecId && selectedSpec ? (
          <>
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-foreground mb-1">
                Vídeo · {selectedSpec.name}
              </h2>
              <p className="text-sm text-muted-foreground">Contenido orientado a tu nicho.</p>
            </div>
            <SpecializationVideo
              spec={selectedSpec}
              specId={selectedSpecId}
              dbUrl={previewData?.spec_videos?.[selectedSpecId] ?? null}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-foreground/15 bg-foreground/[0.03] px-6 py-14 text-center">
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Pulsa una especialización arriba para cargar aquí el vídeo correspondiente.
            </p>
          </div>
        )}
      </section>

      <CourseBenefits />
      <DojoChallenge />

      <div id="course-cta" className="w-full max-w-xl mx-auto mt-16 text-center scroll-mt-32">
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-8 py-4 rounded-full bg-gradient-to-r from-primary via-accent to-chart-2 text-foreground font-medium text-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/30"
        >
          Empezar ahora
        </button>
        <p className="text-xs text-muted-foreground mt-4">
          No enseñamos todo. Enseñamos lo que vale la pena usar.
        </p>
      </div>
    </div>
  )
}
