import "server-only"

import { createAdminClient } from "@/lib/supabase/admin"
import { resolveMediaKind } from "./media"
import type { AcademyTool, ToolPreset } from "./types"

const TOOL_COLUMNS =
  "id, slug, name, category, short_description, long_description, hero_image_url, status, is_public_visible, required_plan, sort_order, created_at, updated_at"

const PRESET_COLUMNS = `id, tool_slug, slug, name, short_description, long_description,
  thumbnail_url, example_video_url, example_image_url, mode, output_type,
  prompt_template, input_count, input_labels, duration_seconds, aspect_ratio,
  motion_intensity, credit_cost, external_tool_hint, status, sort_order,
  created_at, updated_at,
  user_inputs, steps, output_step_id, faqs,
  seo_long_form, meta_title, meta_description, meta_keywords,
  hero_video_url`

/** Tool + media representativa para la galería visual de /tools. */
export type ToolWithPreview = AcademyTool & {
  preview_url: string | null
  preview_is_video: boolean
  preset_count: number
}

/**
 * Tools live/beta enriquecidas con un `preview_url` por tool para la
 * galería visual: prioridad hero_video_url del preset destacado →
 * placeholder del output step → example_image/video → thumbnail →
 * hero_image_url de la tool. preset_count = nº de recetas live/beta.
 */
export async function getPublishedToolsWithPreview(): Promise<ToolWithPreview[]> {
  try {
    const supabase = createAdminClient()
    const [toolsRes, presetsRes] = await Promise.all([
      supabase
        .from("academy_tools")
        .select(TOOL_COLUMNS)
        .in("status", ["live", "beta"])
        // Escaparate público: solo tools marcadas como visibles. El acceso
        // por URL directa (/tools/[slug]) NO depende de este flag.
        .eq("is_public_visible", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("tool_presets")
        .select(
          "tool_slug, sort_order, hero_video_url, example_video_url, example_image_url, thumbnail_url, steps, output_step_id, status",
        )
        .in("status", ["live", "beta"])
        .order("sort_order", { ascending: true }),
    ])

    const presetsByTool = new Map<string, Array<Record<string, unknown>>>()
    for (const p of (presetsRes.data ?? []) as Array<Record<string, unknown>>) {
      const slug = p.tool_slug as string
      const arr = presetsByTool.get(slug) ?? []
      arr.push(p)
      presetsByTool.set(slug, arr)
    }

    return await Promise.all(((toolsRes.data ?? []) as unknown as AcademyTool[]).map(async (tool) => {
      const ps = presetsByTool.get(tool.slug) ?? []
      let url: string | null = null

      // 1. hero_video_url del primer preset que lo tenga
      for (const p of ps) {
        if (p.hero_video_url) {
          url = p.hero_video_url as string
          break
        }
      }
      // 2. placeholder del output step / ejemplos / thumbnail
      if (!url) {
        for (const p of ps) {
          const steps = Array.isArray(p.steps) ? (p.steps as Array<Record<string, unknown>>) : []
          const out =
            steps.find((s) => s.id === p.output_step_id) ?? steps[steps.length - 1]
          const cand =
            (out?.placeholder_image_url as string | undefined) ??
            (p.example_image_url as string | undefined) ??
            (p.example_video_url as string | undefined) ??
            (p.thumbnail_url as string | undefined)
          if (cand) {
            url = cand
            break
          }
        }
      }
      // 3. hero_image_url de la tool
      if (!url) url = tool.hero_image_url ?? null

      return {
        ...tool,
        preview_url: url,
        // Resuelto por Content-Type: los blobs no traen extensión, así que el
        // chequeo por extensión daba siempre false y los vídeos del escaparate
        // caían en un <img> roto.
        preview_is_video: url ? (await resolveMediaKind(url)) === "video" : false,
        preset_count: ps.length,
      }
    }))
  } catch (err) {
    console.error("[tools/queries] consulta fallida", err)
    return []
  }
}

/** Todas las tools live/beta (para /tools showcase). */
export async function getPublishedTools(): Promise<AcademyTool[]> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("academy_tools")
      .select(TOOL_COLUMNS)
      .in("status", ["live", "beta"])
      .order("sort_order", { ascending: true })
    return (data ?? []) as unknown as AcademyTool[]
  } catch (err) {
    console.error("[tools/queries] consulta fallida", err)
    return []
  }
}

export async function getToolBySlug(slug: string): Promise<AcademyTool | null> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("academy_tools")
      .select(TOOL_COLUMNS)
      .eq("slug", slug)
      .in("status", ["live", "beta"])
      .maybeSingle()
    return (data ?? null) as unknown as AcademyTool | null
  } catch (err) {
    console.error("[tools/queries] consulta fallida", err)
    return null
  }
}

/** Presets live/beta de una tool, ordenados por sort_order. */
export async function getPresetsForTool(toolSlug: string): Promise<ToolPreset[]> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("tool_presets")
      .select(PRESET_COLUMNS)
      .eq("tool_slug", toolSlug)
      .in("status", ["live", "beta"])
      .order("sort_order", { ascending: true })
    return (data ?? []) as unknown as ToolPreset[]
  } catch (err) {
    console.error("[tools/queries] consulta fallida", err)
    return []
  }
}

/** Tamaño de tanda del grid de una tool: ~2 filas (5 columnas en desktop). */
export const TOOLS_PAGE_SIZE = 10

/**
 * Página de presets live/beta de una tool para el grid con autoload.
 * Devuelve la tanda [offset, offset+limit) + el total para saber si
 * quedan más por cargar.
 */
export async function getPresetsForToolPage(
  toolSlug: string,
  offset: number,
  limit: number,
): Promise<{ presets: ToolPreset[]; total: number }> {
  try {
    const supabase = createAdminClient()
    const { data, count } = await supabase
      .from("tool_presets")
      .select(PRESET_COLUMNS, { count: "exact" })
      .eq("tool_slug", toolSlug)
      .in("status", ["live", "beta"])
      .order("sort_order", { ascending: true })
      .range(offset, offset + limit - 1)
    return {
      presets: (data ?? []) as unknown as ToolPreset[],
      total: count ?? 0,
    }
  } catch (err) {
    console.error("[tools/queries] consulta fallida", err)
    return { presets: [], total: 0 }
  }
}

export async function getPresetBySlug(
  toolSlug: string,
  presetSlug: string,
): Promise<ToolPreset | null> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("tool_presets")
      .select(PRESET_COLUMNS)
      .eq("tool_slug", toolSlug)
      .eq("slug", presetSlug)
      .in("status", ["live", "beta"])
      .maybeSingle()
    return (data ?? null) as unknown as ToolPreset | null
  } catch (err) {
    console.error("[tools/queries] consulta fallida", err)
    return null
  }
}

/* ─── Admin (sin filtro de status) ─────────────────────────────────────── */

export async function getAllToolsForAdmin(): Promise<AcademyTool[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("academy_tools")
    .select(TOOL_COLUMNS)
    .order("sort_order", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as AcademyTool[]
}

export async function getToolBySlugAdmin(slug: string): Promise<AcademyTool | null> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("academy_tools")
    .select(TOOL_COLUMNS)
    .eq("slug", slug)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data ?? null) as unknown as AcademyTool | null
}

export async function getAllPresetsForToolAdmin(toolSlug: string): Promise<ToolPreset[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("tool_presets")
    .select(PRESET_COLUMNS)
    .eq("tool_slug", toolSlug)
    .order("sort_order", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as ToolPreset[]
}

export async function getPresetBySlugAdmin(
  toolSlug: string,
  presetSlug: string,
): Promise<ToolPreset | null> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("tool_presets")
    .select(PRESET_COLUMNS)
    .eq("tool_slug", toolSlug)
    .eq("slug", presetSlug)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data ?? null) as unknown as ToolPreset | null
}
