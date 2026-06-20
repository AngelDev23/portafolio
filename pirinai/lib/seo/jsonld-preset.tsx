import "server-only"

import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import type { AcademyTool, ToolPreset } from "@/lib/tools/types"

/**
 * JSON-LD específico para presets de tools. Tres componentes:
 *  - PresetHowToJsonLd: schema.org HowTo con steps, supply (inputs) y
 *    tool (modelos/herramientas sugeridas). Lo que Google interpreta para
 *    mostrar rich snippets de tutorial.
 *  - PresetFaqJsonLd: schema.org FAQPage si el preset tiene faqs.
 *    Genera el "People also ask" en SERP.
 *  - PresetBreadcrumbJsonLd: BreadcrumbList Home > Tools > [Tool] > [Preset].
 *
 * Los tres se renderizan en server, embebidos como <script type=
 * "application/ld+json"> en el head del documento.
 */

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

function script(json: unknown, id?: string) {
  return (
    <script
      type="application/ld+json"
      id={id}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: safeJsonLd(json) }}
    />
  )
}

function durationISO(seconds: number | null | undefined): string | undefined {
  if (!seconds || seconds <= 0) return undefined
  return `PT${Math.max(1, Math.round(seconds))}S`
}

/* ─── HowTo ─────────────────────────────────────────────────────────────── */

export function PresetHowToJsonLd({
  preset,
  tool,
}: {
  preset: ToolPreset
  tool: AcademyTool
}) {
  const origin = getAcademiaPublicOrigin()
  const url = `${origin}/tools/${tool.slug}/${preset.slug}`
  const isVideo = preset.output_type === "video"

  // Si el preset tiene steps multi-paso (campo nuevo del SEO-recipe),
  // los usamos. Si no, fallback al modelo legacy 1-paso con
  // prompt_template + input_labels.
  // Resuelve las URLs de imagen de los inputs de un step (user.<key> →
  // example_url, step.<id> → placeholder del step previo) para enriquecer
  // el array `image` del HowToStep. schema.org admite múltiples imágenes
  // por step → Google puede mostrar más miniaturas en SERP.
  const inputImagesFor = (refs: string[] | undefined): string[] => {
    if (!Array.isArray(refs)) return []
    const urls: string[] = []
    for (const ref of refs) {
      if (typeof ref !== "string") continue
      if (ref.startsWith("user.")) {
        const u = preset.user_inputs?.find((x) => x.key === ref.slice(5))
        if (u?.example_url) urls.push(u.example_url)
      } else if (ref.startsWith("step.")) {
        const st = preset.steps?.find((x) => x.id === ref.slice(5))
        if (st?.placeholder_image_url) urls.push(st.placeholder_image_url)
      }
    }
    return urls
  }

  const steps =
    preset.steps && preset.steps.length > 0
      ? preset.steps.map((s, i) => {
          // Galería del step: entradas (inputs resueltos) + resultado.
          const images = [
            ...inputImagesFor(s.inputs),
            ...(s.placeholder_image_url ? [s.placeholder_image_url] : []),
          ]
          return {
            "@type": "HowToStep",
            position: s.order ?? i + 1,
            name: s.name ?? `Paso ${s.order ?? i + 1}`,
            text:
              s.prompt_explanation ??
              s.short_description ??
              `Genera ${isVideo ? "vídeo" : "imagen"} con ${s.model ?? "IA"}.`,
            ...(images.length === 1
              ? { image: images[0] }
              : images.length > 1
                ? { image: images }
                : {}),
          }
        })
      : [
          {
            "@type": "HowToStep",
            position: 1,
            name: preset.name,
            text:
              preset.long_description ??
              preset.short_description ??
              `Genera ${isVideo ? "vídeo" : "imagen"} con ${preset.external_tool_hint ?? "IA"}.`,
            ...(preset.example_image_url ? { image: preset.example_image_url } : {}),
          },
        ]

  const supply =
    preset.user_inputs && preset.user_inputs.length > 0
      ? preset.user_inputs.map((u) => ({
          "@type": "HowToSupply",
          name: u.label ?? u.key,
        }))
      : preset.input_labels && preset.input_labels.length > 0
        ? preset.input_labels.map((label) => ({
            "@type": "HowToSupply",
            name: label,
          }))
        : []

  const toolEntities: Array<{ "@type": "HowToTool"; name: string }> = []
  if (preset.steps && preset.steps.length > 0) {
    const models = new Set<string>()
    for (const s of preset.steps) if (s.model) models.add(s.model)
    for (const m of models) toolEntities.push({ "@type": "HowToTool", name: m })
  } else if (preset.external_tool_hint) {
    toolEntities.push({ "@type": "HowToTool", name: preset.external_tool_hint })
  }

  const totalTime = isVideo
    ? durationISO((preset.duration_seconds ?? 5) * (steps.length || 1) + 60)
    : "PT5M"

  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: preset.meta_title ?? `${preset.name} con IA`,
    description:
      preset.meta_description ??
      preset.short_description ??
      `Tutorial paso a paso para crear ${preset.name.toLowerCase()} con IA.`,
    inLanguage: "es-ES",
    url,
    ...(preset.example_image_url || preset.thumbnail_url
      ? { image: preset.example_image_url ?? preset.thumbnail_url }
      : {}),
    totalTime,
    ...(supply.length > 0 ? { supply } : {}),
    ...(toolEntities.length > 0 ? { tool: toolEntities } : {}),
    step: steps,
  }

  return script(howTo, "preset-howto-jsonld")
}

/* ─── FAQ ───────────────────────────────────────────────────────────────── */

export function PresetFaqJsonLd({ preset }: { preset: ToolPreset }) {
  if (!preset.faqs || preset.faqs.length === 0) return null
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: preset.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  }
  return script(faq, "preset-faq-jsonld")
}

/* ─── Breadcrumb ────────────────────────────────────────────────────────── */

export function PresetBreadcrumbJsonLd({
  preset,
  tool,
}: {
  preset: ToolPreset
  tool: AcademyTool
}) {
  const origin = getAcademiaPublicOrigin()
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${origin}/tools` },
      {
        "@type": "ListItem",
        position: 3,
        name: tool.name,
        item: `${origin}/tools/${tool.slug}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: preset.name,
        item: `${origin}/tools/${tool.slug}/${preset.slug}`,
      },
    ],
  }
  return script(breadcrumb, "preset-breadcrumb-jsonld")
}
