import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  BookOpen,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"
import { NebulaBackground } from "@/components/academia/nebula-background"
import { StepNoteToggle } from "@/components/academia/step-note-toggle"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import {
  PresetBreadcrumbJsonLd,
  PresetFaqJsonLd,
  PresetHowToJsonLd,
} from "@/lib/seo/jsonld-preset"
import { getPresetBySlug, getToolBySlug } from "@/lib/tools/queries"
import { resolveMediaKinds } from "@/lib/tools/media"
import { getToolCreditsRemaining } from "@/lib/tools/access"
import { CopyPromptButton } from "@/components/academia/copy-prompt-button"
import { MediaLightbox } from "@/components/academia/media-lightbox"

type Props = {
  params: Promise<{ "tool-slug": string; "preset-slug": string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { "tool-slug": toolSlug, "preset-slug": presetSlug } = await params
  const preset = await getPresetBySlug(toolSlug, presetSlug)
  const path = `/tools/${toolSlug}/${presetSlug}`
  if (!preset) {
    return buildAcademiaMetadata({
      path,
      title: "Preset no encontrado — Pirinai Academy",
      description: "Este preset no está disponible.",
      noindex: true,
    })
  }

  const isVideo = preset.output_type === "video"
  const action = isVideo ? "vídeo" : "imagen"
  const tool = preset.external_tool_hint ?? "IA generativa"

  // Title con keywords reales. Override si meta_title está seteado.
  const title =
    preset.meta_title ??
    `${preset.name} con IA — Tutorial paso a paso con ${tool} | Pirinai Academy`

  // Description con keywords + CTA. Override si meta_description está seteado.
  const description =
    preset.meta_description ??
    preset.short_description ??
    `Aprende a crear ${preset.name.toLowerCase()} — ${action} con IA usando ${tool}. Receta completa con prompt blindado, explicación pedagógica y FAQs.`

  // OG image: ejemplo del preset si existe, si no thumbnail.
  const ogImage =
    (isVideo ? preset.example_image_url : preset.example_image_url) ??
    preset.thumbnail_url ??
    undefined

  return buildAcademiaMetadata({
    path,
    title,
    description,
    ogImage,
  })
}

/**
 * Resuelve una referencia de input dentro de un step a un label legible.
 *   "user.foto_alumno"  → label del user_input con key="foto_alumno"
 *   "step.composite"    → "Resultado del Paso 1" (si el step composite tiene order=1)
 *   "input_2" / otros   → se devuelve tal cual.
 */
type ResolvedThumb = {
  ref: string
  label: string
  url: string | null
  origin: "user" | "step" | "unknown"
}

/**
 * Resuelve una referencia de input ("user.<key>" / "step.<id>") a los
 * datos de su thumb: label legible + URL de la imagen de ejemplo
 * (user_inputs[].example_url) o del output del step previo
 * (steps[].placeholder_image_url). url=null → la UI muestra fallback
 * de icono + label.
 */
function resolveInputThumb(
  ref: string,
  userInputs: ReadonlyArray<{ key: string; label: string; example_url?: string | null }>,
  steps: ReadonlyArray<{ id: string; order?: number; name?: string; placeholder_image_url?: string | null }>,
): ResolvedThumb {
  if (typeof ref !== "string") return { ref: String(ref), label: String(ref), url: null, origin: "unknown" }
  if (ref.startsWith("user.")) {
    const key = ref.slice(5)
    const found = userInputs.find((u) => u.key === key)
    return {
      ref,
      label: found?.label ?? key,
      url: found?.example_url ?? null,
      origin: "user",
    }
  }
  if (ref.startsWith("step.")) {
    const id = ref.slice(5)
    const idx = steps.findIndex((s) => s.id === id)
    const found = idx >= 0 ? steps[idx] : undefined
    const order = found?.order ?? (idx >= 0 ? idx + 1 : undefined)
    return {
      ref,
      label: order ? `Resultado del Paso ${order}` : id,
      url: found?.placeholder_image_url ?? null,
      origin: "step",
    }
  }
  return { ref, label: ref, url: null, origin: "unknown" }
}

/** Convierte '9:16' / '16:9' / '1:1' / '4:5' a CSS aspect-ratio. */
function aspectRatioToCss(ratio: string): string {
  const match = /^\s*(\d+)\s*[:/x]\s*(\d+)\s*$/.exec(ratio)
  if (!match) return "9 / 16"
  return `${match[1]} / ${match[2]}`
}

// Markdown light: paragraphs + ## subheadings + ** bold ** + - lists.
// Para descripciones cortas internas del preset. Si los presets crecen
// considerablemente, usaremos marked como en el blog.
function renderSimpleMarkdown(md: string): string {
  if (!md) return ""
  const escape = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
  const lines = md.split("\n")
  const out: string[] = []
  let inList = false
  for (const raw of lines) {
    const line = escape(raw).trim()
    if (line.startsWith("## ")) {
      if (inList) {
        out.push("</ul>")
        inList = false
      }
      out.push(`<h3>${line.slice(3)}</h3>`)
    } else if (line.startsWith("- ")) {
      if (!inList) {
        out.push("<ul>")
        inList = true
      }
      out.push(`<li>${line.slice(2)}</li>`)
    } else if (line === "") {
      if (inList) {
        out.push("</ul>")
        inList = false
      }
    } else {
      if (inList) {
        out.push("</ul>")
        inList = false
      }
      out.push(`<p>${line}</p>`)
    }
  }
  if (inList) out.push("</ul>")
  return out
    .join("\n")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, '<code class="rounded bg-foreground/10 px-1 py-0.5 text-[0.9em]">$1</code>')
}

export default async function PresetDetailPage({ params }: Props) {
  const { "tool-slug": toolSlug, "preset-slug": presetSlug } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [tool, preset, credits] = await Promise.all([
    getToolBySlug(toolSlug),
    getPresetBySlug(toolSlug, presetSlug),
    user ? getToolCreditsRemaining(user.id) : Promise.resolve(0),
  ])
  if (!tool || !preset) notFound()

  const isGenerate = preset.mode === "generate"
  const enoughCredits = !Number.isFinite(credits) || credits >= preset.credit_cost
  const longHtml = preset.long_description ? renderSimpleMarkdown(preset.long_description) : ""
  const seoLongFormHtml = preset.seo_long_form
    ? renderSimpleMarkdown(preset.seo_long_form)
    : ""
  // Server-side gate: el prompt blindado solo se renderiza para usuarios
  // logueados. Para anónimos, en su lugar aparece un CTA paywall que
  // empuja a registro/login. Crítico: el prompt NO debe llegar al HTML
  // que ve Google — si lo escondemos solo con CSS, lo indexa igual y la
  // protección se rompe.
  const canSeePrompt = Boolean(user)

  // Los blobs de placeholders/inputs se suben SIN extensión, así que no se
  // puede saber por la URL si son vídeo o imagen. Resolvemos el tipo real por
  // Content-Type (cacheado) para elegir <video> vs <img> correctamente — si no,
  // un vídeo cae en un <img> y queda roto en Chrome/Firefox/Opera.
  const mediaKinds = await resolveMediaKinds([
    ...(preset.user_inputs ?? []).map((u) => u.example_url),
    ...(preset.steps ?? []).map((s) => s.placeholder_image_url),
  ])
  const isVideo = (url: string): boolean => mediaKinds.get(url) === "video"

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <NebulaBackground />

      <div className="relative z-10">
        <Header />

        <main className="pt-28 pb-24 px-6">
          {/* JSON-LD: HowTo + FAQPage (si hay faqs) + BreadcrumbList. */}
          <PresetHowToJsonLd preset={preset} tool={tool} />
          <PresetFaqJsonLd preset={preset} />
          <PresetBreadcrumbJsonLd preset={preset} tool={tool} />

          <div className="max-w-6xl mx-auto">
            {/* Back */}
            <Link
              href={`/tools/${toolSlug}`}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground mb-8"
            >
              <ArrowLeft className="size-4" />
              Volver a {tool.name}
            </Link>

            {/* Header */}
            <header className="mb-10">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {isGenerate ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    <Wand2 className="size-3" />
                    Generación
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-foreground/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground/60">
                    <Lock className="size-3" />
                    Solo prompt
                  </span>
                )}
                {preset.external_tool_hint && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-foreground/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground/60">
                    {preset.external_tool_hint}
                  </span>
                )}
              </div>
              <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
                {preset.name}
              </h1>
              {preset.short_description && (
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                  {preset.short_description}
                </p>
              )}
            </header>

            {preset.steps && preset.steps.length > 0 ? (
              /* ─── Modo multi-paso (receta tutorial) ──────────────────── */
              <div className="space-y-12">
                {/* Hero del preset — sizzle reel del experto (v1.3). El
                    montaje viral que muestra el flujo entero (input →
                    transición → resultado). Es el gancho de la página. */}
                {preset.hero_video_url && (
                  <figure className="flex flex-col items-center">
                    {/* w-fit en wrapper + caja → el recuadro abraza el vídeo
                        sea cual sea su proporción (vertical 9:16 incluida). El
                        pie va FUERA de este contexto para no estirar la caja y
                        dejar bandas negras que rompen el redondeado. */}
                    <div className="relative w-fit max-w-full">
                      {/* Halo glow violet/cobalt/magenta detrás */}
                      <div
                        aria-hidden
                        className="pointer-events-none absolute -inset-8 rounded-[2rem] blur-3xl opacity-75"
                        style={{
                          background:
                            "linear-gradient(135deg, oklch(0.65 0.18 240 / 0.55), oklch(0.55 0.22 290 / 0.65), oklch(0.62 0.24 340 / 0.40))",
                        }}
                      />
                      <div className="relative w-fit max-w-full overflow-hidden rounded-3xl border border-foreground/15 bg-black/40 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.7),0_16px_40px_-12px_oklch(0.55_0.22_290_/_0.45)]">
                        <video
                          src={preset.hero_video_url}
                          autoPlay
                          muted
                          loop
                          playsInline
                          controls
                          preload="metadata"
                          className="block max-h-[560px] max-w-full w-auto rounded-3xl"
                        />
                      </div>
                    </div>
                    <figcaption className="mt-3 text-center text-[10px] uppercase tracking-[0.28em] text-violet-300/85 font-mono">
                      Montaje completo · resultado real del flujo
                    </figcaption>
                  </figure>
                )}

                {/* Settings compactos full-width */}
                <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-foreground/45 mb-1 inline-flex items-center gap-1.5">
                      <ImageIcon className="size-3" />
                      Output
                    </div>
                    <div className="font-mono text-sm uppercase">{preset.output_type}</div>
                  </div>
                  {preset.output_type === "video" && (
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-foreground/45 mb-1 inline-flex items-center gap-1.5">
                        <Clock className="size-3" />
                        Duración
                      </div>
                      <div className="font-mono text-sm">{preset.duration_seconds}s</div>
                    </div>
                  )}
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-foreground/45 mb-1 inline-flex items-center gap-1.5">
                      <Maximize2 className="size-3" />
                      Aspecto
                    </div>
                    <div className="font-mono text-sm">{preset.aspect_ratio}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-foreground/45 mb-1 inline-flex items-center gap-1.5">
                      <Sparkles className="size-3" />
                      Pasos
                    </div>
                    <div className="font-mono text-sm">{preset.steps.length}</div>
                  </div>
                </section>

                {/* Long description larga (si la hay) */}
                {longHtml && (
                  <section
                    className="preset-prose max-w-3xl"
                    // eslint-disable-next-line react/no-danger
                    dangerouslySetInnerHTML={{ __html: longHtml }}
                  />
                )}

                {/* User inputs — lo que el alumno debe preparar */}
                {preset.user_inputs && preset.user_inputs.length > 0 && (
                  <section>
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/55 mb-4">
                      Lo que necesitas preparar
                    </h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {preset.user_inputs.map((input) => (
                        <li
                          key={input.key}
                          className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4"
                        >
                          <div className="flex items-start gap-3">
                            {/* Thumb del ejemplo del experto (v1.3) — solo
                                si example_url existe y es imagen/video. */}
                            {input.example_url && (
                              <MediaLightbox
                                src={input.example_url}
                                alt={`Ejemplo: ${input.label}`}
                                isVideo={isVideo(input.example_url)}
                                className="group/zoom relative shrink-0 cursor-zoom-in overflow-hidden rounded-lg border border-violet-400/30 shadow-md shadow-violet-500/20"
                              >
                                {isVideo(input.example_url) ? (
                                  <video
                                    src={input.example_url}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    preload="metadata"
                                    className="block size-16 object-cover"
                                  />
                                ) : (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={input.example_url}
                                    alt={`Ejemplo: ${input.label}`}
                                    className="block size-16 object-cover"
                                  />
                                )}
                              </MediaLightbox>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-sm font-semibold text-foreground">
                                  {input.label}
                                </span>
                                {input.required && (
                                  <span className="text-amber-300/85 text-[9px] font-bold uppercase tracking-wider">
                                    requerido
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-foreground/55 uppercase tracking-wider font-mono">
                                {input.type}
                              </div>
                              {input.example_url && (
                                <div className="mt-1.5 text-[11px] italic text-violet-300/75 leading-snug">
                                  {input.example_caption ?? "Así lo subió el experto"}
                                </div>
                              )}
                              {input.options && input.options.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {input.options.map((opt) => (
                                    <span
                                      key={opt.value}
                                      className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] px-2 py-0.5 text-[10px] text-foreground/65"
                                    >
                                      {opt.label}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Pasos del tutorial */}
                <section>
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/55 mb-6">
                    Pasos del tutorial · {preset.steps.length}
                  </h2>
                  <ol className="space-y-2">
                    {[...preset.steps]
                      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                      .map((step, i, arr) => {
                        const inputThumbs = (
                          Array.isArray(step.inputs) ? step.inputs : []
                        ).map((ref) =>
                          resolveInputThumb(ref, preset.user_inputs ?? [], arr),
                        )
                        const hasInputs = inputThumbs.length > 0
                        const hasResult = Boolean(step.placeholder_image_url)
                        const hasExplanation = Boolean(step.prompt_explanation)
                        // Modo horizontal "input →(?) output" solo cuando hay
                        // ambos. Si no, el "?" va vertical arriba (como antes).
                        const horizontal = hasInputs && hasResult
                        const noteHtml = hasExplanation
                          ? renderSimpleMarkdown(step.prompt_explanation as string)
                          : ""

                        const renderThumb = (t: ResolvedThumb) => (
                          <figure
                            key={t.ref}
                            className="flex w-20 shrink-0 flex-col items-center gap-1.5"
                          >
                            {t.url ? (
                              <MediaLightbox
                                src={t.url}
                                alt={t.label}
                                isVideo={isVideo(t.url)}
                                className="group/zoom relative size-20 cursor-zoom-in overflow-hidden rounded-xl border border-foreground/15 bg-foreground/[0.03] shadow-md"
                              >
                                {isVideo(t.url) ? (
                                  <video
                                    src={t.url}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    preload="metadata"
                                    className="size-full object-cover"
                                  />
                                ) : (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img src={t.url} alt={t.label} className="size-full object-cover" />
                                )}
                              </MediaLightbox>
                            ) : (
                              <div className="size-20 overflow-hidden rounded-xl border border-foreground/15 bg-foreground/[0.03] shadow-md">
                                <div className="flex size-full items-center justify-center">
                                  <ImageIcon className="size-6 text-foreground/30" />
                                </div>
                              </div>
                            )}
                            <figcaption className="line-clamp-2 text-center text-[10px] leading-tight text-foreground/60">
                              {t.label}
                            </figcaption>
                          </figure>
                        )

                        const outputFigure = step.placeholder_image_url ? (
                          <figure className="flex flex-col items-center">
                            {/* w-fit → el recuadro abraza el media; el pie va
                                fuera para no estirar la caja (mismo criterio
                                que el hero, sin bandas que rompan el borde). */}
                            <div className="relative w-fit max-w-full">
                              <div
                                aria-hidden
                                className="pointer-events-none absolute -inset-6 rounded-[2rem] blur-3xl opacity-70"
                                style={{
                                  background:
                                    "linear-gradient(135deg, oklch(0.65 0.18 240 / 0.45), oklch(0.55 0.22 290 / 0.55), oklch(0.62 0.24 340 / 0.35))",
                                }}
                              />
                              <div className="relative w-fit max-w-full overflow-hidden rounded-2xl border border-foreground/15 bg-black/40 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65),0_12px_32px_-12px_oklch(0.55_0.22_290_/_0.35)]">
                                {isVideo(step.placeholder_image_url) ? (
                                  <video
                                    src={step.placeholder_image_url}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    className="block max-h-[440px] max-w-full w-auto rounded-2xl"
                                  />
                                ) : (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={step.placeholder_image_url}
                                    alt={`Resultado del paso ${step.order ?? i + 1}`}
                                    className="block max-h-[440px] max-w-full w-auto rounded-2xl"
                                  />
                                )}
                              </div>
                            </div>
                            <figcaption className="mt-2 text-center text-[10px] uppercase tracking-wider text-foreground/45 font-mono">
                              Resultado del paso {step.order ?? i + 1}
                            </figcaption>
                          </figure>
                        ) : null

                        return (
                        <li key={step.id ?? i}>
                          {/* Conector vertical "?" — SOLO en modo vertical (sin
                              input→output horizontal). El post-it se renderiza
                              server-side; cliente controla open/close. */}
                          {!horizontal && hasExplanation && (
                            <StepNoteToggle
                              orientation="vertical"
                              stepOrder={step.order ?? i + 1}
                              isFirst={i === 0}
                              htmlContent={noteHtml}
                            />
                          )}
                          {!horizontal && !hasExplanation && i > 0 && (
                            <div className="step-note" aria-hidden>
                              <div className="step-note__line step-note__line--top" />
                              <div className="step-note__line step-note__line--bottom" />
                            </div>
                          )}

                          <article className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] overflow-hidden">
                            {/* Header del step — "Paso N: nombre" estilo
                                workflow Freepik (sin círculo grande, eyebrow
                                arriba + título limpio). */}
                            <header className="flex items-start gap-4 p-5 border-b border-foreground/10">
                              <div className="flex-1 min-w-0">
                                <div className="text-[10px] font-bold uppercase tracking-[0.32em] text-violet-300/85 mb-1.5 font-mono">
                                  Paso {step.order ?? i + 1}
                                </div>
                                <h3 className="text-xl font-bold text-foreground leading-tight tracking-tight sm:text-2xl">
                                  {step.name ?? `Paso ${step.order ?? i + 1}`}
                                </h3>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[10px] uppercase tracking-wider text-foreground/55 font-mono">
                                  <span>{step.kind}</span>
                                  {step.model && (
                                    <>
                                      <span className="text-foreground/30">·</span>
                                      <span>{step.model}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              {step.external_tool_url && (
                                <a
                                  href={step.external_tool_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                                >
                                  Abrir
                                  <ExternalLink className="size-3" />
                                </a>
                              )}
                            </header>

                            {/* ENTRADAS dentro del card — SOLO en modo vertical
                                (step con inputs pero sin resultado). En modo
                                horizontal las entradas van en la fila
                                input→output debajo del card. */}
                            {!horizontal && hasInputs && (
                              <div className="border-b border-foreground/10 px-5 py-5">
                                <span className="block text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/45 font-mono mb-3">
                                  Entradas de este paso
                                </span>
                                <div className="flex flex-wrap items-start gap-3">
                                  {inputThumbs.map(renderThumb)}
                                </div>
                              </div>
                            )}

                            {/* Prompt — server-side gate */}
                            {canSeePrompt ? (
                              <div className="p-5">
                                <div className="mb-3 flex items-center justify-between">
                                  <h4 className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/55">
                                    Prompt blindado
                                  </h4>
                                  <CopyPromptButton
                                    text={step.prompt}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-foreground/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground/75 transition-colors hover:border-primary/40 hover:text-primary"
                                  />
                                </div>
                                <pre className="whitespace-pre-wrap rounded-lg border border-foreground/10 bg-foreground/[0.02] p-3 font-mono text-[11px] leading-relaxed text-foreground/80">
                                  {step.prompt}
                                </pre>
                              </div>
                            ) : (
                              <div className="p-5 bg-primary/[0.04]">
                                <div className="mb-2 flex items-center gap-2">
                                  <Lock className="size-4 text-primary" />
                                  <h4 className="text-[10px] font-bold uppercase tracking-[0.28em] text-primary">
                                    Prompt blindado · solo alumnos
                                  </h4>
                                </div>
                                <p className="text-sm text-foreground/75 mb-3 leading-relaxed">
                                  Desbloquea el prompt completo de este paso con cualquier plan.
                                  La explicación de qué hace cada parte ya la tienes arriba.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  <Link
                                    href={`/auth/login?next=/tools/${toolSlug}/${presetSlug}`}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/15 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/25"
                                  >
                                    Iniciar sesión
                                  </Link>
                                  <Link
                                    href="/venta"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-foreground/15 bg-foreground/[0.04] px-3 py-2 text-xs font-semibold text-foreground/80 transition-colors hover:bg-foreground/[0.07]"
                                  >
                                    Ver planes
                                  </Link>
                                </div>
                              </div>
                            )}
                          </article>

                          {/* MODO HORIZONTAL: [Entradas] →(?) [Resultado] en una
                              fila. El "?" (flecha con interrogante) abre el
                              post-it. En mobile se apila vertical (↓). */}
                          {horizontal && (
                            <div className="mt-5 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
                              <div className="flex flex-col items-center gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/45 font-mono">
                                  Entradas
                                </span>
                                <div className="flex flex-wrap items-start justify-center gap-3">
                                  {inputThumbs.map(renderThumb)}
                                </div>
                              </div>

                              {/* Flecha con "?" (o flecha estática si no hay nota) */}
                              {hasExplanation ? (
                                <StepNoteToggle
                                  orientation="horizontal"
                                  stepOrder={step.order ?? i + 1}
                                  isFirst={false}
                                  htmlContent={noteHtml}
                                />
                              ) : (
                                <div
                                  className="flex items-center justify-center text-2xl text-foreground/40"
                                  aria-hidden
                                >
                                  <span className="hidden sm:inline">→</span>
                                  <span className="sm:hidden">↓</span>
                                </div>
                              )}

                              {outputFigure}
                            </div>
                          )}

                          {/* MODO VERTICAL: output grande debajo (cuando no es
                              horizontal pero sí hay resultado). */}
                          {!horizontal && outputFigure}
                        </li>
                        )
                      })}
                  </ol>
                  {preset.output_step_id && (
                    <p className="mt-6 text-xs text-foreground/55 leading-relaxed">
                      El resultado final del tutorial es el paso{" "}
                      <strong className="text-foreground/85 font-mono">
                        {preset.output_step_id}
                      </strong>
                      .
                    </p>
                  )}
                </section>
              </div>
            ) : (
              /* ─── Modo legacy (1 prompt, 1 preview) ───────────────────── */
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[420px_1fr] lg:items-start">
              {/* Preview — usa aspect ratio real del preset */}
              <section className="mx-auto w-full max-w-[420px]">
                {preset.example_video_url && preset.output_type === "video" ? (
                  <div
                    className="overflow-hidden rounded-2xl border border-white/10 bg-foreground/[0.02] shadow-2xl shadow-black/40"
                    style={{ aspectRatio: aspectRatioToCss(preset.aspect_ratio) }}
                  >
                    <video
                      src={preset.example_video_url}
                      autoPlay
                      muted
                      loop
                      playsInline
                      controls
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : preset.example_image_url ? (
                  <div
                    className="overflow-hidden rounded-2xl border border-white/10 bg-foreground/[0.02] shadow-2xl shadow-black/40"
                    style={{ aspectRatio: aspectRatioToCss(preset.aspect_ratio) }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preset.example_image_url}
                      alt={preset.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="flex w-full items-center justify-center rounded-2xl border border-dashed border-foreground/15"
                    style={{
                      aspectRatio: aspectRatioToCss(preset.aspect_ratio),
                      background:
                        "linear-gradient(135deg, oklch(0.6 0.18 230 / 0.25), oklch(0.5 0.2 280 / 0.15) 60%, oklch(0.3 0.05 250 / 0.4))",
                    }}
                  >
                    <ImageIcon className="size-12 text-foreground/30" />
                  </div>
                )}

                {/* Long description */}
                {longHtml && (
                  <div
                    className="preset-prose mt-8"
                    // eslint-disable-next-line react/no-danger
                    dangerouslySetInnerHTML={{ __html: longHtml }}
                  />
                )}
              </section>

              {/* Action panel */}
              <aside className="lg:sticky lg:top-24 self-start space-y-5">
                {/* Settings */}
                <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5">
                  <h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/55">
                    Configuración del preset
                  </h2>
                  <dl className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-foreground/55 inline-flex items-center gap-1.5">
                        <ImageIcon className="size-3.5" />
                        Output
                      </dt>
                      <dd className="font-mono uppercase">{preset.output_type}</dd>
                    </div>
                    {preset.output_type === "video" && (
                      <div className="flex items-center justify-between">
                        <dt className="text-foreground/55 inline-flex items-center gap-1.5">
                          <Clock className="size-3.5" />
                          Duración
                        </dt>
                        <dd className="font-mono">{preset.duration_seconds}s</dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <dt className="text-foreground/55 inline-flex items-center gap-1.5">
                        <Maximize2 className="size-3.5" />
                        Aspecto
                      </dt>
                      <dd className="font-mono">{preset.aspect_ratio}</dd>
                    </div>
                    {preset.motion_intensity && preset.output_type === "video" && (
                      <div className="flex items-center justify-between">
                        <dt className="text-foreground/55 inline-flex items-center gap-1.5">
                          <Zap className="size-3.5" />
                          Intensidad
                        </dt>
                        <dd className="font-mono uppercase">{preset.motion_intensity}</dd>
                      </div>
                    )}
                    {preset.input_count > 0 && (
                      <div className="flex items-start justify-between gap-3">
                        <dt className="text-foreground/55 inline-flex items-center gap-1.5">
                          <ImageIcon className="size-3.5" />
                          Inputs
                        </dt>
                        <dd className="text-right font-mono text-xs">
                          {preset.input_labels.length > 0
                            ? preset.input_labels.join(" + ")
                            : `${preset.input_count} imagen${preset.input_count === 1 ? "" : "es"}`}
                        </dd>
                      </div>
                    )}
                    {isGenerate && (
                      <div className="flex items-center justify-between pt-3 border-t border-foreground/10">
                        <dt className="text-foreground/55 inline-flex items-center gap-1.5">
                          <Sparkles className="size-3.5" />
                          Coste
                        </dt>
                        <dd className="font-bold text-sky-300">
                          {preset.credit_cost} {preset.credit_cost === 1 ? "crédito" : "créditos"}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Prompt — server-side gate. Anónimos NO ven el prompt
                    en el HTML (Google indexaría igual si lo escondiéramos
                    solo con CSS). */}
                {canSeePrompt ? (
                  <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/55">
                        Prompt blindado
                      </h2>
                      <CopyPromptButton
                        text={preset.prompt_template}
                        className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-foreground/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground/75 transition-colors hover:border-primary/40 hover:text-primary"
                      />
                    </div>
                    <pre className="whitespace-pre-wrap rounded-lg border border-foreground/10 bg-foreground/[0.02] p-3 font-mono text-[11px] leading-relaxed text-foreground/80">
                      {preset.prompt_template}
                    </pre>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-primary/30 bg-primary/[0.06] p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <Lock className="size-4 text-primary" />
                      <h2 className="text-[10px] font-bold uppercase tracking-[0.28em] text-primary">
                        Prompt blindado · solo para alumnos
                      </h2>
                    </div>
                    <p className="mb-4 text-sm leading-relaxed text-foreground/75">
                      El prompt completo en inglés — el atajo curado que enseñamos en
                      Pirinai Academy — se desbloquea con cualquier plan. La explicación
                      pedagógica de qué hace cada parte ya la tienes en este tutorial.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/auth/login?next=/tools/${toolSlug}/${presetSlug}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/15 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/25"
                      >
                        Iniciar sesión
                      </Link>
                      <Link
                        href="/venta"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-foreground/15 bg-foreground/[0.04] px-4 py-2.5 text-sm font-semibold text-foreground/80 transition-colors hover:bg-foreground/[0.07]"
                      >
                        Ver planes
                      </Link>
                    </div>
                  </div>
                )}

                {/* CTA */}
                {isGenerate ? (
                  <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-300 mb-2">
                      Generación
                    </p>
                    <p className="mb-4 text-sm text-emerald-50/80">
                      La generación con Higgsfield está casi lista. Mientras tanto, copia el
                      prompt y úsalo en tu propia cuenta — el resultado es el mismo.
                    </p>
                    <button
                      type="button"
                      disabled
                      className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/15 px-4 py-3 text-sm font-semibold text-emerald-200/60"
                    >
                      <Wand2 className="size-4" />
                      Generar — Próximamente
                    </button>
                    {!enoughCredits && Number.isFinite(credits) && (
                      <p className="mt-2 text-center text-[11px] text-amber-300">
                        Te faltan créditos ({credits} de {preset.credit_cost}).
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-primary/25 bg-primary/[0.06] p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary mb-2">
                      Cómo usar este prompt
                    </p>
                    <ol className="space-y-2 text-sm text-foreground/80">
                      <li className="flex gap-2">
                        <span className="font-mono text-foreground/40">1.</span>
                        <span>Pulsa <strong>Copiar prompt</strong> arriba.</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="font-mono text-foreground/40">2.</span>
                        <span>
                          Pégalo en {preset.external_tool_hint ?? "Higgsfield / Kling / Runway"} (image-to-video).
                        </span>
                      </li>
                      <li className="flex gap-2">
                        <span className="font-mono text-foreground/40">3.</span>
                        <span>Sube tus {preset.input_count} imagen{preset.input_count === 1 ? "" : "es"} y dale a Generar.</span>
                      </li>
                    </ol>
                    {preset.external_tool_hint && (
                      <a
                        href={
                          preset.external_tool_hint.toLowerCase().includes("higgsfield")
                            ? "https://higgsfield.ai/"
                            : preset.external_tool_hint.toLowerCase().includes("kling")
                              ? "https://klingai.com/"
                              : preset.external_tool_hint.toLowerCase().includes("runway")
                                ? "https://runwayml.com/"
                                : "#"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                      >
                        Abrir {preset.external_tool_hint}
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                )}
              </aside>
              </div>
            )}

            {/* SEO long-form: bloque editorial con eyebrow + drop cap + tags. */}
            {seoLongFormHtml && (
              <section
                className="mt-20 max-w-3xl"
                aria-label="Sobre este tutorial"
              >
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/[0.06] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-violet-300/85">
                  <BookOpen className="size-3" />
                  Sobre este tutorial
                </div>
                <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl mb-8">
                  Cómo funciona, para quién, y qué vas a conseguir
                </h2>
                <article
                  className="seo-prose"
                  // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: seoLongFormHtml }}
                />
                {preset.meta_keywords && preset.meta_keywords.length > 0 && (
                  <div className="mt-10 flex flex-wrap items-center gap-2 pt-6 border-t border-foreground/10">
                    <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/45 mr-1">
                      Etiquetas
                    </span>
                    {preset.meta_keywords.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] px-2.5 py-0.5 text-[10px] text-foreground/65 font-mono"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* FAQs visibles — cada pregunta en su <details> (válido para
                FAQPage schema, contenido siempre crawleable). */}
            {preset.faqs && preset.faqs.length > 0 && (
              <section className="mt-20 max-w-3xl" aria-label="Preguntas frecuentes">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-foreground/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/60">
                  FAQ
                </div>
                <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl mb-8">
                  Preguntas frecuentes
                </h2>
                <div className="divide-y divide-foreground/10 border-y border-foreground/10">
                  {preset.faqs.map((faq, i) => (
                    <details
                      key={i}
                      className="group/faq"
                    >
                      <summary className="cursor-pointer list-none py-5 flex items-start gap-4 hover:text-foreground transition-colors">
                        <span className="font-mono text-xs text-violet-300/70 mt-1 shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h3 className="flex-1 text-base font-semibold text-foreground leading-snug">
                          {faq.question}
                        </h3>
                        <span
                          aria-hidden
                          className="size-6 shrink-0 rounded-full border border-foreground/20 bg-foreground/[0.04] flex items-center justify-center text-sm leading-none text-foreground/55 transition-all group-open/faq:rotate-45 group-open/faq:border-violet-400/50 group-open/faq:bg-violet-500/15 group-open/faq:text-violet-300"
                        >
                          +
                        </span>
                      </summary>
                      <div className="pb-6 pl-10 pr-2 text-[15px] leading-relaxed text-foreground/75">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  )
}
