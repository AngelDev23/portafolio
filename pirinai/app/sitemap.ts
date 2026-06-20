import type { MetadataRoute } from "next"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import { getPublishedSlugs } from "@/lib/blog/queries"

/**
 * Sitemap dinámico de academia.pirinai.com.
 *
 * Incluye:
 *  - Páginas estáticas públicas (home, landings de track, legales, venta,
 *    blog, tools listing).
 *  - Páginas dinámicas: cada curso publicado, cada blog post publicado,
 *    cada academy_tool live/beta + cada tool_preset live/beta. Lastmod
 *    tomado de updated_at de cada fila.
 *
 * Excluye:
 *  - /admin, /auth, /api, /dashboard (también en robots).
 *  - /teacher (interno).
 *  - /[...slug] catch-all (lógica especial).
 *
 * Se sirve en /sitemap.xml (la middleware lo exempta de la reescritura
 * host-based en lib/academia-host.ts).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getAcademiaPublicOrigin()
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${origin}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${origin}/cursos/ads`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/cursos/automatizaciones`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/cursos/apps`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${origin}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${origin}/venta`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/privacidad`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${origin}/terminos`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ]

  let courseEntries: MetadataRoute.Sitemap = []
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("academy_courses")
      .select("slug, updated_at")
      .eq("is_published", true)
      .order("updated_at", { ascending: false })

    if (data) {
      courseEntries = data.map((course) => ({
        url: `${origin}/cursos/${course.slug}`,
        lastModified: course.updated_at ? new Date(course.updated_at) : now,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }))
    }
  } catch {
    // Si la query falla (tabla movida, downtime, lo que sea), devolvemos
    // solo las estáticas — el sitemap nunca debe petar.
  }

  let toolEntries: MetadataRoute.Sitemap = []
  let presetEntries: MetadataRoute.Sitemap = []
  try {
    const supabase = createAdminClient()
    const { data: tools } = await supabase
      .from("academy_tools")
      .select("slug, updated_at")
      .in("status", ["live", "beta"])
      .order("sort_order", { ascending: true })

    if (tools) {
      toolEntries = tools.map((tool) => ({
        url: `${origin}/tools/${tool.slug}`,
        lastModified: tool.updated_at ? new Date(tool.updated_at) : now,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      }))
    }

    const { data: presets } = await supabase
      .from("tool_presets")
      .select("tool_slug, slug, updated_at")
      .in("status", ["live", "beta"])
      .order("sort_order", { ascending: true })

    if (presets) {
      presetEntries = presets.map((preset) => ({
        url: `${origin}/tools/${preset.tool_slug}/${preset.slug}`,
        lastModified: preset.updated_at ? new Date(preset.updated_at) : now,
        changeFrequency: "weekly" as const,
        priority: 0.9, // alta prioridad — son los SEO targets principales
      }))
    }
  } catch {
    // Sitemap robusto: si las tablas no existen / falla la query, devuelve
    // solo lo que tiene.
  }

  const blogPosts = await getPublishedSlugs()
  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${origin}/blog/${post.slug}`,
    lastModified: post.updated_at ? new Date(post.updated_at) : now,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }))

  // Dedupe por URL: cuando una entrada estática (p. ej. /cursos/automatizaciones)
  // también aparece en el query dinámico de academy_courses, nos quedamos con
  // la del query dinámico (lastmod real de la fila) y descartamos el placeholder
  // estático. Mantenemos el orden de aparición original para el resto.
  const all: MetadataRoute.Sitemap = [
    ...staticEntries,
    ...courseEntries,
    ...toolEntries,
    ...presetEntries,
    ...blogEntries,
  ]
  const byUrl = new Map<string, MetadataRoute.Sitemap[number]>()
  for (const entry of all) {
    byUrl.set(entry.url, entry) // las dinámicas vienen después → ganan
  }
  return [...byUrl.values()]
}
