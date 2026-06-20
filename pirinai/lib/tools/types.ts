export type ToolStatus = "live" | "beta" | "coming-soon" | "archived"
export type PresetMode = "prompt_only" | "generate"
export type MotionIntensity = "low" | "medium" | "high"
export type OutputType = "video" | "image"

export type AcademyTool = {
  id: string
  slug: string
  name: string
  category: string
  short_description: string | null
  long_description: string | null
  hero_image_url: string | null
  status: ToolStatus
  is_public_visible: boolean
  required_plan: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

/** Input que el alumno debe preparar antes del tutorial. */
export type PresetUserInput = {
  key: string
  label: string
  type: "image" | "text" | "select"
  required: boolean
  accept?: string
  options?: Array<{ value: string; label: string }>
  /** v1.3 — URL pública de un ejemplo del input que subió el experto al hilo Discord. */
  example_url?: string | null
  /** v1.3 — caption explicativo del ejemplo. Ej: "Plano medio sobre fondo neutro". */
  example_caption?: string | null
}

/** Step individual de la receta multi-paso. */
export type PresetStep = {
  order: number
  id: string
  kind: "generate_image" | "generate_video" | "compose" | "upscale"
  model: string
  prompt: string
  prompt_explanation: string | null
  placeholder_image_url: string | null
  external_tool_url: string | null
  params: Record<string, unknown> | null
  inputs: string[]
  /** Opcional, redundante con id pero a veces lo metemos legible. */
  name?: string
  short_description?: string
}

/** Entrada de FAQ curada del hilo Discord. */
export type PresetFaq = {
  question: string
  answer: string
}

export type ToolPreset = {
  id: string
  tool_slug: string
  slug: string
  name: string
  short_description: string | null
  long_description: string | null
  thumbnail_url: string | null
  example_video_url: string | null
  example_image_url: string | null
  mode: PresetMode
  output_type: OutputType
  prompt_template: string
  input_count: number
  input_labels: string[]
  duration_seconds: number
  aspect_ratio: string
  motion_intensity: MotionIntensity | null
  credit_cost: number
  external_tool_hint: string | null
  status: ToolStatus
  sort_order: number
  created_at: string
  updated_at: string

  /* ─── Multi-paso (migration 20260524100000_tool_presets_recipe) ────── */
  user_inputs: PresetUserInput[] | null
  steps: PresetStep[] | null
  output_step_id: string | null
  faqs: PresetFaq[] | null

  /* ─── SEO (migration 20260524110000_tool_presets_seo) ──────────────── */
  seo_long_form: string | null
  meta_title: string | null
  meta_description: string | null
  meta_keywords: string[] | null

  /* ─── v1.3 (migration 20260525110000_tool_presets_hero_video) ─────── */
  hero_video_url: string | null
}

export type ToolGeneration = {
  id: string
  user_id: string
  tool_slug: string
  preset_slug: string
  input_image_urls: string[]
  prompt_used: string
  output_url: string | null
  status: "pending" | "processing" | "done" | "failed" | "cancelled"
  error_message: string | null
  credits_used: number
  created_at: string
  updated_at: string
  started_at: string | null
  completed_at: string | null
}
