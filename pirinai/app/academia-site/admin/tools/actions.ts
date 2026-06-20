"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import { pingIndexNow } from "@/lib/seo/indexnow"

const VALID_STATUS = ["live", "beta", "coming-soon", "archived"] as const
type ToolStatusLiteral = (typeof VALID_STATUS)[number]
const VALID_MODE = ["prompt_only", "generate"] as const
type ModeLiteral = (typeof VALID_MODE)[number]
const VALID_OUTPUT = ["video", "image"] as const
type OutputLiteral = (typeof VALID_OUTPUT)[number]
const VALID_MOTION = ["low", "medium", "high"] as const

function readRequired(fd: FormData, key: string): string {
  const v = fd.get(key)
  if (typeof v !== "string" || !v.trim()) throw new Error(`Falta el campo ${key}`)
  return v.trim()
}

function optStr(fd: FormData, key: string): string | null {
  const v = fd.get(key)
  if (typeof v !== "string") return null
  const t = v.trim()
  return t ? t : null
}

function optInt(fd: FormData, key: string, fallback: number): number {
  const v = fd.get(key)
  if (typeof v !== "string" || !v.trim()) return fallback
  const n = Number(v)
  return Number.isFinite(n) ? Math.round(n) : fallback
}

function bool(fd: FormData, key: string): boolean {
  const v = fd.get(key)
  return v === "on" || v === "true"
}

function readStatus(fd: FormData): ToolStatusLiteral {
  const v = optStr(fd, "status") ?? "live"
  return (VALID_STATUS as readonly string[]).includes(v) ? (v as ToolStatusLiteral) : "live"
}

function readMode(fd: FormData): ModeLiteral {
  const v = optStr(fd, "mode") ?? "prompt_only"
  return (VALID_MODE as readonly string[]).includes(v) ? (v as ModeLiteral) : "prompt_only"
}

function readOutput(fd: FormData): OutputLiteral {
  const v = optStr(fd, "output_type") ?? "video"
  return (VALID_OUTPUT as readonly string[]).includes(v) ? (v as OutputLiteral) : "video"
}

function readMotion(fd: FormData): "low" | "medium" | "high" | null {
  const v = optStr(fd, "motion_intensity")
  if (!v) return null
  return (VALID_MOTION as readonly string[]).includes(v)
    ? (v as "low" | "medium" | "high")
    : null
}

function readLabels(fd: FormData): string[] {
  const raw = optStr(fd, "input_labels") ?? ""
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4)
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function refresh(toolSlug?: string, presetSlug?: string) {
  revalidatePath("/admin/tools")
  revalidatePath("/academia-site/admin/tools")
  revalidatePath("/tools")
  revalidatePath("/academia-site/tools")
  if (toolSlug) {
    revalidatePath(`/tools/${toolSlug}`)
    revalidatePath(`/academia-site/tools/${toolSlug}`)
    revalidatePath(`/academia-site/admin/tools/${toolSlug}`)
    if (presetSlug) {
      revalidatePath(`/tools/${toolSlug}/${presetSlug}`)
      revalidatePath(`/academia-site/tools/${toolSlug}/${presetSlug}`)
      revalidatePath(`/academia-site/admin/tools/${toolSlug}/${presetSlug}`)
    }
  }
}

/**
 * Ping IndexNow cuando una tool o preset queda en status='live'. Llama
 * fire-and-forget — no espera respuesta para no bloquear el formulario.
 * Si INDEXNOW_KEY no está configurado, no hace nada.
 */
function maybePingIndexNow(
  status: string,
  toolSlug: string,
  presetSlug?: string,
) {
  if (status !== "live") return
  const origin = getAcademiaPublicOrigin()
  const urls = presetSlug
    ? [`${origin}/tools/${toolSlug}/${presetSlug}`, `${origin}/tools/${toolSlug}`]
    : [`${origin}/tools/${toolSlug}`, `${origin}/tools`]
  pingIndexNow(urls)
}

/* ─── Tool CRUD ────────────────────────────────────────────────────────── */

export async function createTool(formData: FormData) {
  await requireAcademyAdmin()
  const name = readRequired(formData, "name")
  const slugInput = optStr(formData, "slug")
  const slug = slugify(slugInput ?? name)
  if (!slug) throw new Error("Slug inválido")

  const supabase = createAdminClient()
  const status = readStatus(formData)
  const { error } = await supabase.from("academy_tools").insert({
    slug,
    name,
    category: optStr(formData, "category") ?? "inmobiliarias",
    short_description: optStr(formData, "short_description"),
    long_description: optStr(formData, "long_description"),
    hero_image_url: optStr(formData, "hero_image_url"),
    status,
    is_public_visible: bool(formData, "is_public_visible"),
    required_plan: optStr(formData, "required_plan"),
    sort_order: optInt(formData, "sort_order", 100),
  })
  if (error) throw new Error(`No se pudo crear la tool: ${error.message}`)
  refresh(slug)
  maybePingIndexNow(status, slug)
  redirect(`/academia-site/admin/tools/${slug}`)
}

export async function updateTool(formData: FormData) {
  await requireAcademyAdmin()
  const id = readRequired(formData, "id")
  const previousSlug = readRequired(formData, "previous_slug")
  const name = readRequired(formData, "name")
  const slug = slugify(readRequired(formData, "slug"))
  if (!slug) throw new Error("Slug inválido")

  const supabase = createAdminClient()
  const status = readStatus(formData)
  const { error } = await supabase
    .from("academy_tools")
    .update({
      slug,
      name,
      category: optStr(formData, "category") ?? "inmobiliarias",
      short_description: optStr(formData, "short_description"),
      long_description: optStr(formData, "long_description"),
      hero_image_url: optStr(formData, "hero_image_url"),
      status,
      is_public_visible: bool(formData, "is_public_visible"),
      required_plan: optStr(formData, "required_plan"),
      sort_order: optInt(formData, "sort_order", 100),
    })
    .eq("id", id)
  if (error) throw new Error(`No se pudo guardar la tool: ${error.message}`)
  refresh(previousSlug)
  maybePingIndexNow(status, slug)
  if (slug !== previousSlug) {
    refresh(slug)
    redirect(`/academia-site/admin/tools/${slug}`)
  }
}

export async function deleteTool(formData: FormData) {
  await requireAcademyAdmin()
  const id = readRequired(formData, "id")
  const supabase = createAdminClient()
  const { error } = await supabase.from("academy_tools").delete().eq("id", id)
  if (error) throw new Error(`No se pudo borrar la tool: ${error.message}`)
  refresh()
  redirect("/academia-site/admin/tools")
}

/* ─── Preset CRUD ──────────────────────────────────────────────────────── */

function commonPresetPayload(formData: FormData) {
  return {
    name: readRequired(formData, "name"),
    short_description: optStr(formData, "short_description"),
    long_description: optStr(formData, "long_description"),
    thumbnail_url: optStr(formData, "thumbnail_url"),
    example_video_url: optStr(formData, "example_video_url"),
    example_image_url: optStr(formData, "example_image_url"),
    mode: readMode(formData),
    output_type: readOutput(formData),
    // Opcional: los presets multi-paso guardan el prompt en cada paso, no en
    // este campo raíz. La columna es NOT NULL, así que enviamos "" (no null).
    prompt_template: optStr(formData, "prompt_template") ?? "",
    input_count: Math.max(0, Math.min(4, optInt(formData, "input_count", 1))),
    input_labels: readLabels(formData),
    duration_seconds: Math.max(1, optInt(formData, "duration_seconds", 5)),
    aspect_ratio: optStr(formData, "aspect_ratio") ?? "9:16",
    motion_intensity: readMotion(formData),
    credit_cost: Math.max(0, optInt(formData, "credit_cost", 1)),
    external_tool_hint: optStr(formData, "external_tool_hint"),
    status: readStatus(formData),
    sort_order: optInt(formData, "sort_order", 100),
  }
}

export async function createPreset(formData: FormData) {
  await requireAcademyAdmin()
  const toolSlug = readRequired(formData, "tool_slug")
  const slugInput = optStr(formData, "slug")
  const slug = slugify(slugInput ?? readRequired(formData, "name"))
  if (!slug) throw new Error("Slug inválido")

  const supabase = createAdminClient()
  const payload = commonPresetPayload(formData)
  const { error } = await supabase
    .from("tool_presets")
    .insert({ tool_slug: toolSlug, slug, ...payload })
  if (error) throw new Error(`No se pudo crear el preset: ${error.message}`)
  refresh(toolSlug, slug)
  maybePingIndexNow(payload.status, toolSlug, slug)
  redirect(`/academia-site/admin/tools/${toolSlug}/${slug}`)
}

export async function updatePreset(formData: FormData) {
  await requireAcademyAdmin()
  const id = readRequired(formData, "id")
  const toolSlug = readRequired(formData, "tool_slug")
  const previousSlug = readRequired(formData, "previous_slug")
  const slug = slugify(readRequired(formData, "slug"))
  if (!slug) throw new Error("Slug inválido")

  const supabase = createAdminClient()
  const payload = commonPresetPayload(formData)
  const { error } = await supabase
    .from("tool_presets")
    .update({ slug, ...payload })
    .eq("id", id)
  if (error) throw new Error(`No se pudo guardar el preset: ${error.message}`)
  refresh(toolSlug, previousSlug)
  maybePingIndexNow(payload.status, toolSlug, slug)
  if (slug !== previousSlug) {
    refresh(toolSlug, slug)
    redirect(`/academia-site/admin/tools/${toolSlug}/${slug}`)
  }
}

export async function deletePreset(formData: FormData) {
  await requireAcademyAdmin()
  const id = readRequired(formData, "id")
  const toolSlug = readRequired(formData, "tool_slug")
  const supabase = createAdminClient()
  const { error } = await supabase.from("tool_presets").delete().eq("id", id)
  if (error) throw new Error(`No se pudo borrar el preset: ${error.message}`)
  refresh(toolSlug)
  redirect(`/academia-site/admin/tools/${toolSlug}`)
}
