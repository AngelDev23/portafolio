import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"
import { GrainOverlay } from "@/components/academia/grain-overlay"
import { PresetGrid } from "@/components/academia/preset-grid"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { getPresetsForToolPage, getToolBySlug, TOOLS_PAGE_SIZE } from "@/lib/tools/queries"
import { getToolCreditsRemaining } from "@/lib/tools/access"

const CATEGORY_LABEL: Record<string, string> = {
  inmobiliarias: "Inmobiliarias",
  pymes: "PYMEs",
  marketing: "Marketing",
  virales: "Virales",
  apps: "Apps",
  general: "General",
}

type Props = {
  params: Promise<{ "tool-slug": string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { "tool-slug": slug } = await params
  const tool = await getToolBySlug(slug)
  if (!tool) {
    return buildAcademiaMetadata({
      path: `/tools/${slug}`,
      title: "Tool no encontrada — Pirinai Academy",
      description: "Esta herramienta no está disponible.",
      noindex: true,
    })
  }
  return buildAcademiaMetadata({
    path: `/tools/${slug}`,
    title: `${tool.name} con IA — Tutoriales paso a paso | Pirinai Academy`,
    description:
      tool.short_description ??
      `Aprende a crear ${tool.name.toLowerCase()} con IA. Tutoriales prácticos con prompts blindados y herramientas profesionales.`,
  })
}

export default async function ToolPage({ params }: Props) {
  const { "tool-slug": slug } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const tool = await getToolBySlug(slug)
  if (!tool) notFound()

  const [firstPage, credits] = await Promise.all([
    getPresetsForToolPage(slug, 0, TOOLS_PAGE_SIZE),
    user ? getToolCreditsRemaining(user.id) : Promise.resolve(0),
  ])
  const presets = firstPage.presets
  const hasMore = presets.length < firstPage.total

  return (
    <div className="relative min-h-screen bg-background">
      <GrainOverlay />

      <div className="relative z-10">
        <Header />

        <main className="pt-28 pb-24">
          <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
            {/* Back + credits/CTA — sobrio, sin glows */}
            <div className="mb-8 flex items-center justify-between">
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 text-xs font-medium text-foreground/55 transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" />
                Herramientas
              </Link>
              {!user ? (
                <Link
                  href={`/auth/login?next=/tools/${slug}`}
                  className="text-xs font-semibold text-foreground/70 underline-offset-4 hover:text-foreground hover:underline"
                >
                  Inicia sesión
                </Link>
              ) : Number.isFinite(credits) ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/55">
                  <Sparkles className="size-3.5 text-foreground/40" />
                  {credits} créditos
                </span>
              ) : (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                  Admin
                </span>
              )}
            </div>

            {/* Hero — editorial, hairline inferior */}
            <header className="mb-12 max-w-3xl border-b border-foreground/10 pb-10">
              <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-foreground/45">
                {CATEGORY_LABEL[tool.category] ?? tool.category}
              </span>
              <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                {tool.name}
              </h1>
              {tool.short_description && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/65 sm:text-lg">
                  {tool.short_description}
                </p>
              )}
            </header>

            {/* Grid uniforme estilo Higgsfield: cards verticales 9:16 con autoplay */}
            {presets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-sm text-foreground/55">
                Esta tool todavía no tiene presets publicados.
              </div>
            ) : (
              <PresetGrid
                toolSlug={tool.slug}
                initialPresets={presets}
                initialHasMore={hasMore}
                isAdmin={!Number.isFinite(credits)}
              />
            )}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  )
}
