import type { Metadata } from "next"
import { ArrowUpRight, BookMarked, Sparkles, Wand2 } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"
import { GrainOverlay } from "@/components/academia/grain-overlay"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { getPublishedToolsWithPreview } from "@/lib/tools/queries"
import { getToolCreditsRemaining } from "@/lib/tools/access"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/tools",
    title: "Herramientas de IA para vídeo e imagen | Pirinai Academy",
    description:
      "Tutoriales paso a paso para crear vídeo e imagen con IA: transiciones inmobiliarias, hooks virales y más. Prompts blindados con Higgsfield, Kling, Runway y Freepik.",
  })
}

const STATIC_TOOLS = [
  {
    href: "/tools/prompt-refiner",
    icon: Wand2,
    title: "Prompt Refiner",
    description:
      "Convierte cualquier idea vaga en un prompt maestro listo para ChatGPT, Claude, Cursor, V0 o tu stack.",
  },
  {
    href: "/tools/prompt-library",
    icon: BookMarked,
    title: "Librería de Prompts",
    description:
      "Prompts curados por el equipo de Pirinai Academy. Cópialos y úsalos directamente en tus proyectos.",
  },
]

const CATEGORY_LABEL: Record<string, string> = {
  inmobiliarias: "Inmobiliarias",
  pymes: "PYMEs",
  marketing: "Marketing",
  virales: "Virales",
  apps: "Apps",
  general: "General",
}

function isVideo(url: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)
}

export default async function AcademiaToolsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [dynamicTools, credits] = await Promise.all([
    getPublishedToolsWithPreview(),
    user ? getToolCreditsRemaining(user.id) : Promise.resolve(0),
  ])

  return (
    <div className="relative min-h-screen bg-background">
      <GrainOverlay />

      <div className="relative z-10">
        <Header />

      <main className="px-6 pt-28 pb-24">
        <div className="mx-auto max-w-6xl">
          {/* ── Cabecera editorial ──────────────────────────────────── */}
          <header className="mb-14 border-b border-foreground/10 pb-10">
            <div className="mb-5 flex items-center justify-between gap-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-foreground/45">
                Tutoriales · IA aplicada
              </span>
              {user && Number.isFinite(credits) && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/55">
                  <Sparkles className="size-3.5 text-foreground/40" />
                  {credits} créditos
                </span>
              )}
              {user && !Number.isFinite(credits) && (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                  Admin
                </span>
              )}
              {!user && (
                <Link
                  href="/auth/login?next=/tools"
                  className="text-xs font-semibold text-foreground/70 underline-offset-4 hover:text-foreground hover:underline"
                >
                  Inicia sesión
                </Link>
              )}
            </div>
            <h1 className="max-w-3xl text-balance text-5xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl">
              Herramientas para crear con IA
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/65">
              Tutoriales paso a paso para vídeo e imagen: transiciones
              inmobiliarias, hooks virales y más. Cada receta trae el prompt
              blindado y la explicación de qué hace cada parte.
            </p>
          </header>

          {/* ── Galería de generadores ──────────────────────────────── */}
          {dynamicTools.length > 0 && (
            <section className="mb-20">
              <h2 className="mb-6 text-sm font-semibold text-foreground/50">
                Generadores de vídeo e imagen
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {dynamicTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-xl border border-foreground/10 bg-foreground/[0.03] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-foreground/25"
                  >
                    {/* Media real de la tool */}
                    {tool.preview_url ? (
                      tool.preview_is_video || isVideo(tool.preview_url) ? (
                        <video
                          src={tool.preview_url}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={tool.preview_url}
                          alt={tool.name}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )
                    ) : (
                      <div className="absolute inset-0 bg-foreground/[0.04]" />
                    )}

                    {/* Degradado inferior para legibilidad del texto */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    {/* Overlay de texto */}
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-white/60">
                        <span>{CATEGORY_LABEL[tool.category] ?? tool.category}</span>
                        {tool.preset_count > 0 && (
                          <>
                            <span className="text-white/30">·</span>
                            <span>
                              {tool.preset_count}{" "}
                              {tool.preset_count === 1 ? "receta" : "recetas"}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="flex items-center gap-1.5 text-lg font-semibold leading-tight text-white">
                        {tool.name}
                        <ArrowUpRight className="size-4 shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                      </h3>
                      {tool.short_description && (
                        <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/70">
                          {tool.short_description}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* ── Productividad (estáticas, sobrias) ──────────────────── */}
          <section>
            <h2 className="mb-6 text-sm font-semibold text-foreground/50">
              Productividad
            </h2>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-foreground/10 bg-foreground/10 sm:grid-cols-2">
              {STATIC_TOOLS.map((tool) => {
                const Icon = tool.icon
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group flex flex-col gap-3 bg-background p-6 transition-colors hover:bg-foreground/[0.03]"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="size-5 text-foreground/70" />
                      <ArrowUpRight className="size-4 text-foreground/30 transition-colors group-hover:text-foreground/70" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">
                        {tool.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-foreground/60">
                        {tool.description}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        </div>
      </main>

        <Footer />
      </div>
    </div>
  )
}
