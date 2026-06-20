"use server"

import { revalidatePath } from "next/cache"
import { put } from "@vercel/blob"

import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"

type SubscriptionPlan = "monthly" | "lifetime"

const ACADEMY_FILES_BUCKET = "academy-files"
const ACADEMY_VIDEOS_BUCKET = "academy-videos"

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key)
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Falta el campo ${key}`)
  }
  return value.trim()
}

function readPlan(formData: FormData): SubscriptionPlan {
  const plan = readRequiredString(formData, "plan")
  if (plan !== "monthly" && plan !== "lifetime") {
    throw new Error("Plan invalido")
  }
  return plan
}

function normalizeOptionalDate(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value) return null
  return new Date(value).toISOString()
}

function normalizeOptionalText(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function normalizeCheckbox(value: FormDataEntryValue | null) {
  return value === "on" || value === "true"
}

function normalizeNumber(value: FormDataEntryValue | null, fallback = 0) {
  if (typeof value !== "string" || !value.trim()) return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function refreshAcademyRoutes() {
  refreshAdminRoutes()
  revalidatePath("/dashboard")
  revalidatePath("/cursos")
}

function refreshAdminRoutes() {
  revalidatePath("/admin")
  revalidatePath("/academia-site/admin")
}

export async function saveSubscription(formData: FormData) {
  await requireAcademyAdmin()

  const userId = readRequiredString(formData, "userId")
  const plan = readPlan(formData)
  const startsAt = normalizeOptionalDate(formData.get("startsAt")) ?? new Date().toISOString()
  const expiresAt = normalizeOptionalDate(formData.get("expiresAt"))
  const notes = normalizeOptionalText(formData.get("notes"))

  const supabase = createAdminClient()
  const { error } = await supabase.from("user_subscriptions").upsert(
    {
      user_id: userId,
      plan,
      is_active: true,
      starts_at: startsAt,
      expires_at: expiresAt,
      notes,
    },
    { onConflict: "user_id" },
  )

  if (error) {
    throw new Error(`No se pudo guardar la suscripcion: ${error.message}`)
  }

  refreshAdminRoutes()
}

export async function revokeSubscription(formData: FormData) {
  await requireAcademyAdmin()

  const userId = readRequiredString(formData, "userId")
  const supabase = createAdminClient()
  const { error } = await supabase
    .from("user_subscriptions")
    .update({
      is_active: false,
      notes: "Acceso revocado manualmente desde el panel admin",
    })
    .eq("user_id", userId)

  if (error) {
    throw new Error(`No se pudo revocar la suscripcion: ${error.message}`)
  }

  refreshAdminRoutes()
}

export async function deleteSubscription(formData: FormData) {
  await requireAcademyAdmin()

  const userId = readRequiredString(formData, "userId")
  const supabase = createAdminClient()
  const { error } = await supabase
    .from("user_subscriptions")
    .delete()
    .eq("user_id", userId)

  if (error) {
    throw new Error(`No se pudo eliminar la suscripcion: ${error.message}`)
  }

  refreshAdminRoutes()
}

async function uploadCoverImage(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
  const { url } = await put(`courses/covers/${Date.now()}-${safeName}`, file, {
    access: "public",
    contentType: file.type,
  })
  return url
}

export async function createCourse(formData: FormData) {
  await requireAcademyAdmin()

  const name = readRequiredString(formData, "name")
  const slugInput = normalizeOptionalText(formData.get("slug"))
  const slug = slugify(slugInput ?? name)

  if (!slug) {
    throw new Error("No se pudo generar un slug valido para el curso")
  }

  const coverFile = formData.get("coverImageFile")
  let coverImageUrl: string | null = null
  if (coverFile instanceof File && coverFile.size > 0) {
    coverImageUrl = await uploadCoverImage(coverFile)
  }

  const priceEurosRaw = formData.get("priceEuros")
  const priceCents = (() => {
    if (typeof priceEurosRaw !== "string" || !priceEurosRaw.trim()) return null
    const euros = Number(priceEurosRaw.trim().replace(",", "."))
    if (!Number.isFinite(euros) || euros < 0) return null
    return Math.round(euros * 100)
  })()

  const supabase = createAdminClient()
  const { error } = await supabase.from("academy_courses").insert({
    name,
    slug,
    description: normalizeOptionalText(formData.get("description")),
    cover_image_url: coverImageUrl,
    is_published: normalizeCheckbox(formData.get("isPublished")),
    sort_order: normalizeNumber(formData.get("sortOrder")),
    price_cents: priceCents,
  })

  if (error) {
    throw new Error(`No se pudo crear el curso: ${error.message}`)
  }

  refreshAcademyRoutes()
}

export async function updateCourse(formData: FormData) {
  await requireAcademyAdmin()

  const courseId = readRequiredString(formData, "courseId")
  const name = readRequiredString(formData, "name")
  const slug = slugify(readRequiredString(formData, "slug"))

  if (!slug) {
    throw new Error("El slug del curso no es valido")
  }

  const coverFile = formData.get("coverImageFile")
  let coverImageUrl: string | null = normalizeOptionalText(formData.get("currentCoverImageUrl"))
  if (coverFile instanceof File && coverFile.size > 0) {
    coverImageUrl = await uploadCoverImage(coverFile)
  }

  // Precio: input en euros (puede ser decimal), guardamos céntimos. Vacío = null.
  const priceEurosRaw = formData.get("priceEuros")
  const priceCents = (() => {
    if (typeof priceEurosRaw !== "string" || !priceEurosRaw.trim()) return null
    const euros = Number(priceEurosRaw.trim().replace(",", "."))
    if (!Number.isFinite(euros) || euros < 0) return null
    return Math.round(euros * 100)
  })()

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("academy_courses")
    .update({
      name,
      slug,
      description: normalizeOptionalText(formData.get("description")),
      cover_image_url: coverImageUrl,
      is_published: normalizeCheckbox(formData.get("isPublished")),
      sort_order: normalizeNumber(formData.get("sortOrder")),
      price_cents: priceCents,
    })
    .eq("id", courseId)

  if (error) {
    throw new Error(`No se pudo actualizar el curso: ${error.message}`)
  }

  refreshAcademyRoutes()
}

export async function deleteCourse(formData: FormData) {
  await requireAcademyAdmin()

  const courseId = readRequiredString(formData, "courseId")
  const supabase = createAdminClient()
  const { error } = await supabase
    .from("academy_courses")
    .delete()
    .eq("id", courseId)

  if (error) {
    throw new Error(`No se pudo eliminar el curso: ${error.message}`)
  }

  refreshAcademyRoutes()
}

export async function createChapter(formData: FormData) {
  await requireAcademyAdmin()

  const courseId = readRequiredString(formData, "courseId")
  const name = readRequiredString(formData, "name")
  const supabase = createAdminClient()

  let videoStoragePath: string | null = null
  const uploadedVideo = formData.get("videoFile")
  if (uploadedVideo instanceof File && uploadedVideo.size > 0) {
    const safeFileName = uploadedVideo.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    videoStoragePath = `${courseId}/${Date.now()}-${safeFileName}`
    const { error: uploadError } = await supabase.storage
      .from(ACADEMY_VIDEOS_BUCKET)
      .upload(videoStoragePath, uploadedVideo, { upsert: false, contentType: uploadedVideo.type })
    if (uploadError) throw new Error(`No se pudo subir el video: ${uploadError.message}`)
  }

  const { error } = await supabase.from("academy_chapters").insert({
    course_id: courseId,
    name,
    description: normalizeOptionalText(formData.get("description")),
    video_storage_path: videoStoragePath,
    is_published: normalizeCheckbox(formData.get("isPublished")),
    sort_order: normalizeNumber(formData.get("sortOrder")),
  })

  if (error) {
    if (videoStoragePath) {
      await supabase.storage.from(ACADEMY_VIDEOS_BUCKET).remove([videoStoragePath])
    }
    throw new Error(`No se pudo crear el capitulo: ${error.message}`)
  }

  refreshAcademyRoutes()
}

export async function updateChapter(formData: FormData) {
  await requireAcademyAdmin()

  const chapterId = readRequiredString(formData, "chapterId")
  const name = readRequiredString(formData, "name")
  const supabase = createAdminClient()

  let newVideoStoragePath: string | null = null
  const uploadedVideo = formData.get("videoFile")
  if (uploadedVideo instanceof File && uploadedVideo.size > 0) {
    const { data: existing } = await supabase
      .from("academy_chapters")
      .select("video_storage_path")
      .eq("id", chapterId)
      .maybeSingle()

    const safeFileName = uploadedVideo.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    newVideoStoragePath = `${chapterId}/${Date.now()}-${safeFileName}`
    const { error: uploadError } = await supabase.storage
      .from(ACADEMY_VIDEOS_BUCKET)
      .upload(newVideoStoragePath, uploadedVideo, { upsert: false, contentType: uploadedVideo.type })
    if (uploadError) throw new Error(`No se pudo subir el video: ${uploadError.message}`)

    if (existing?.video_storage_path) {
      await supabase.storage.from(ACADEMY_VIDEOS_BUCKET).remove([existing.video_storage_path])
    }
  }

  const updatePayload: Record<string, unknown> = {
    name,
    description: normalizeOptionalText(formData.get("description")),
    is_published: normalizeCheckbox(formData.get("isPublished")),
    sort_order: normalizeNumber(formData.get("sortOrder")),
  }
  if (newVideoStoragePath !== null) {
    updatePayload.video_storage_path = newVideoStoragePath
  }

  const { error } = await supabase
    .from("academy_chapters")
    .update(updatePayload)
    .eq("id", chapterId)

  if (error) {
    if (newVideoStoragePath) {
      await supabase.storage.from(ACADEMY_VIDEOS_BUCKET).remove([newVideoStoragePath])
    }
    throw new Error(`No se pudo actualizar el capitulo: ${error.message}`)
  }

  refreshAcademyRoutes()
}

export async function deleteChapterVideo(formData: FormData) {
  await requireAcademyAdmin()

  const chapterId = readRequiredString(formData, "chapterId")
  const supabase = createAdminClient()

  const { data: chapter } = await supabase
    .from("academy_chapters")
    .select("video_storage_path")
    .eq("id", chapterId)
    .maybeSingle()

  const { error } = await supabase
    .from("academy_chapters")
    .update({ video_storage_path: null })
    .eq("id", chapterId)

  if (error) throw new Error(`No se pudo eliminar el video: ${error.message}`)

  if (chapter?.video_storage_path) {
    await supabase.storage.from(ACADEMY_VIDEOS_BUCKET).remove([chapter.video_storage_path])
  }

  refreshAcademyRoutes()
}

export async function deleteChapter(formData: FormData) {
  await requireAcademyAdmin()

  const chapterId = readRequiredString(formData, "chapterId")
  const supabase = createAdminClient()
  const { error } = await supabase
    .from("academy_chapters")
    .delete()
    .eq("id", chapterId)

  if (error) {
    throw new Error(`No se pudo eliminar el capitulo: ${error.message}`)
  }

  refreshAcademyRoutes()
}

export async function addChapterFile(formData: FormData) {
  await requireAcademyAdmin()

  const chapterId = readRequiredString(formData, "chapterId")
  const name = readRequiredString(formData, "name")
  const fileUrl = normalizeOptionalText(formData.get("fileUrl"))
  const uploadedFile = formData.get("file")
  const supabase = createAdminClient()

  let storagePath: string | null = null
  let mimeType: string | null = null
  let fileSize: number | null = null

  if (uploadedFile instanceof File && uploadedFile.size > 0) {
    const safeFileName = uploadedFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    storagePath = `${chapterId}/${Date.now()}-${safeFileName}`
    mimeType = uploadedFile.type || null
    fileSize = uploadedFile.size

    const { error: uploadError } = await supabase.storage
      .from(ACADEMY_FILES_BUCKET)
      .upload(storagePath, uploadedFile, { upsert: false, contentType: uploadedFile.type })

    if (uploadError) {
      throw new Error(`No se pudo subir el archivo: ${uploadError.message}`)
    }
  }

  if (!fileUrl && !storagePath) {
    throw new Error("Adjunta un archivo o pega una URL")
  }

  const { error } = await supabase.from("academy_chapter_files").insert({
    chapter_id: chapterId,
    name,
    file_url: fileUrl,
    storage_path: storagePath,
    mime_type: mimeType,
    file_size: fileSize,
    sort_order: normalizeNumber(formData.get("sortOrder")),
  })

  if (error) {
    if (storagePath) {
      await supabase.storage.from(ACADEMY_FILES_BUCKET).remove([storagePath])
    }
    throw new Error(`No se pudo guardar el archivo: ${error.message}`)
  }

  refreshAcademyRoutes()
}

// ─── Use-case grid video actions ─────────────────────────────────────────────

const USE_CASE_IDS = [
  "real-estate", "architecture", "product-model", "ugc",
  "avatar", "influencer", "invoices", "virtual-employee",
  "dashboard", "app", "website", "system",
] as const

type UseCaseId = typeof USE_CASE_IDS[number]

function isUseCaseId(v: string): v is UseCaseId {
  return (USE_CASE_IDS as readonly string[]).includes(v)
}

export async function uploadUseCaseVideo(
  _prev: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  try {
    await requireAcademyAdmin()

    const id = readRequiredString(formData, "useCaseId")
    if (!isUseCaseId(id)) return { error: "ID de caso de uso no válido" }

    const file = formData.get("videoFile")
    if (!(file instanceof File) || file.size === 0) return { error: "Selecciona un archivo de vídeo antes de subir." }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    const { url } = await put(`use-cases/${id}-${Date.now()}-${safeName}`, file, {
      access: "public",
      contentType: file.type,
    })

    const supabase = createAdminClient()
    const { error } = await supabase
      .from("use_case_configs")
      .update({ video_url: url, updated_at: new Date().toISOString() })
      .eq("id", id)

    if (error) return { error: `Error guardando vídeo: ${error.message}` }

    refreshAdminRoutes()
    return {}
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error inesperado al subir el vídeo." }
  }
}

export async function deleteUseCaseVideo(formData: FormData) {
  await requireAcademyAdmin()

  const id = readRequiredString(formData, "useCaseId")
  if (!isUseCaseId(id)) throw new Error("ID de caso de uso no válido")

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("use_case_configs")
    .update({ video_url: null, updated_at: new Date().toISOString() })
    .eq("id", id)

  if (error) throw new Error(`Error borrando vídeo: ${error.message}`)

  refreshAdminRoutes()
}

/** Edita el título visible de una tarjeta de la cuadrícula. */
export async function saveUseCaseText(useCaseId: string, title: string) {
  await requireAcademyAdmin()

  if (!isUseCaseId(useCaseId)) return { error: "ID de caso de uso no válido" }
  const clean = title.trim()
  if (!clean) return { error: "El título no puede estar vacío" }
  if (clean.length > 60) return { error: "El título no puede superar 60 caracteres" }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("use_case_configs")
    .update({ title: clean, updated_at: new Date().toISOString() })
    .eq("id", useCaseId)

  if (error) return { error: `Error guardando título: ${error.message}` }

  refreshAdminRoutes()
  revalidatePath("/")
  return {}
}

/** Persiste el orden completo de la cuadrícula (lista ordenada de ids). */
export async function saveUseCaseOrder(orderedIds: string[]) {
  await requireAcademyAdmin()

  if (!Array.isArray(orderedIds) || orderedIds.length !== USE_CASE_IDS.length) {
    return { error: "Orden no válido" }
  }
  const seen = new Set<string>()
  for (const id of orderedIds) {
    if (!isUseCaseId(id) || seen.has(id)) return { error: "Orden no válido" }
    seen.add(id)
  }

  const supabase = createAdminClient()
  const now = new Date().toISOString()
  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await supabase
      .from("use_case_configs")
      .update({ sort_order: i + 1, updated_at: now })
      .eq("id", orderedIds[i])
    if (error) return { error: `Error guardando orden: ${error.message}` }
  }

  refreshAdminRoutes()
  revalidatePath("/")
  return {}
}

// ─── Marketing page video actions ────────────────────────────────────────────

type MarketingVideoType =
  | "short_1"
  | "short_2"
  | "short_3"
  | "intro"
  | "spec_realestate"
  | "spec_ecommerce"
  | "spec_avatars"

const MARKETING_SLUGS = ["ads", "apps", "automatizaciones"] as const

function isMarketingVideoType(v: string): v is MarketingVideoType {
  return ["short_1", "short_2", "short_3", "intro", "spec_realestate", "spec_ecommerce", "spec_avatars"].includes(v)
}

function isMarketingSlug(v: string): v is typeof MARKETING_SLUGS[number] {
  return (MARKETING_SLUGS as readonly string[]).includes(v)
}

export async function uploadMarketingPageVideo(
  _prev: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  try {
    await requireAcademyAdmin()

    const slug = readRequiredString(formData, "slug")
    if (!isMarketingSlug(slug)) return { error: "Slug de página no válido" }

    const videoType = readRequiredString(formData, "videoType")
    if (!isMarketingVideoType(videoType)) return { error: "Tipo de vídeo no válido" }

    const file = formData.get("videoFile")
    if (!(file instanceof File) || file.size === 0) return { error: "Selecciona un archivo de vídeo antes de subir." }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    const { url } = await put(`marketing/${slug}/${videoType}-${Date.now()}-${safeName}`, file, {
      access: "public",
      contentType: file.type,
    })

    const supabase = createAdminClient()

    if (videoType.startsWith("spec_")) {
      const specKey = videoType.replace("spec_", "")
      const { data: current } = await supabase
        .from("marketing_page_configs")
        .select("spec_videos")
        .eq("slug", slug)
        .maybeSingle()

      const merged = { ...((current?.spec_videos ?? {}) as Record<string, string>), [specKey]: url }
      const { error } = await supabase
        .from("marketing_page_configs")
        .update({ spec_videos: merged })
        .eq("slug", slug)
      if (error) return { error: `Error guardando vídeo: ${error.message}` }
    } else {
      const col =
        videoType === "short_1" ? "preview_short_1_url"
        : videoType === "short_2" ? "preview_short_2_url"
        : videoType === "short_3" ? "preview_short_3_url"
        : "intro_video_url"

      const { error } = await supabase
        .from("marketing_page_configs")
        .update({ [col]: url })
        .eq("slug", slug)
      if (error) return { error: `Error guardando vídeo: ${error.message}` }
    }

    revalidatePath(`/academia-site/cursos/${slug}`)
    revalidatePath(`/cursos/${slug}`)
    refreshAdminRoutes()
    return {}
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error inesperado al subir el vídeo." }
  }
}

export async function deleteMarketingPageVideo(formData: FormData) {
  await requireAcademyAdmin()

  const slug = readRequiredString(formData, "slug")
  if (!isMarketingSlug(slug)) throw new Error("Slug de página no válido")

  const videoType = readRequiredString(formData, "videoType")
  if (!isMarketingVideoType(videoType)) throw new Error("Tipo de vídeo no válido")

  const supabase = createAdminClient()

  if (videoType.startsWith("spec_")) {
    const specKey = videoType.replace("spec_", "")
    const { data: current } = await supabase
      .from("marketing_page_configs")
      .select("spec_videos")
      .eq("slug", slug)
      .maybeSingle()

    const updated = { ...((current?.spec_videos ?? {}) as Record<string, string>) }
    delete updated[specKey]
    const { error } = await supabase
      .from("marketing_page_configs")
      .update({ spec_videos: Object.keys(updated).length ? updated : null })
      .eq("slug", slug)
    if (error) throw new Error(`Error borrando spec_video: ${error.message}`)
  } else {
    const col =
      videoType === "short_1" ? "preview_short_1_url"
      : videoType === "short_2" ? "preview_short_2_url"
      : videoType === "short_3" ? "preview_short_3_url"
      : "intro_video_url"

    const { error } = await supabase
      .from("marketing_page_configs")
      .update({ [col]: null })
      .eq("slug", slug)
    if (error) throw new Error(`Error borrando url: ${error.message}`)
  }

  revalidatePath(`/academia-site/cursos/${slug}`)
  revalidatePath(`/cursos/${slug}`)
  refreshAdminRoutes()
}

// ─── Exam actions ────────────────────────────────────────────────────────────

export async function createExam(formData: FormData) {
  await requireAcademyAdmin()

  const chapterId = readRequiredString(formData, "chapterId")
  const title = readRequiredString(formData, "title")
  const supabase = createAdminClient()

  const { error } = await supabase.from("academy_exams").insert({
    chapter_id: chapterId,
    title,
    description: normalizeOptionalText(formData.get("description")),
    passing_score: normalizeNumber(formData.get("passingScore"), 70),
    is_published: normalizeCheckbox(formData.get("isPublished")),
  })

  if (error) throw new Error(`No se pudo crear el examen: ${error.message}`)
  refreshAcademyRoutes()
}

export async function updateExam(formData: FormData) {
  await requireAcademyAdmin()

  const examId = readRequiredString(formData, "examId")
  const title = readRequiredString(formData, "title")
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("academy_exams")
    .update({
      title,
      description: normalizeOptionalText(formData.get("description")),
      passing_score: normalizeNumber(formData.get("passingScore"), 70),
      is_published: normalizeCheckbox(formData.get("isPublished")),
    })
    .eq("id", examId)

  if (error) throw new Error(`No se pudo actualizar el examen: ${error.message}`)
  refreshAcademyRoutes()
}

export async function deleteExam(formData: FormData) {
  await requireAcademyAdmin()

  const examId = readRequiredString(formData, "examId")
  const supabase = createAdminClient()

  const { error } = await supabase.from("academy_exams").delete().eq("id", examId)
  if (error) throw new Error(`No se pudo eliminar el examen: ${error.message}`)
  refreshAcademyRoutes()
}

// ─── Exam question actions ────────────────────────────────────────────────────

function parseOptions(raw: FormDataEntryValue | null): string[] | null {
  if (typeof raw !== "string" || !raw.trim()) return null
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean)
  return lines.length > 0 ? lines : null
}

export async function createExamQuestion(formData: FormData) {
  await requireAcademyAdmin()

  const examId = readRequiredString(formData, "examId")
  const questionType = readRequiredString(formData, "questionType")

  if (!["multiple_choice", "text", "file"].includes(questionType)) {
    throw new Error("Tipo de pregunta no válido")
  }

  const questionText = readRequiredString(formData, "questionText")
  let options: string[] | null = null
  let correctOptionIndex: number | null = null

  if (questionType === "multiple_choice") {
    options = parseOptions(formData.get("options"))
    if (!options || options.length < 2) {
      throw new Error("Selección múltiple requiere al menos 2 opciones")
    }
    const rawIdx = normalizeNumber(formData.get("correctOptionIndex"), 0)
    if (rawIdx < 1 || rawIdx > options.length) {
      throw new Error("Número de respuesta correcta fuera de rango")
    }
    correctOptionIndex = rawIdx - 1
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from("academy_exam_questions").insert({
    exam_id: examId,
    question_type: questionType,
    question_text: questionText,
    description: normalizeOptionalText(formData.get("description")),
    options,
    correct_option_index: correctOptionIndex,
    is_required: normalizeCheckbox(formData.get("isRequired")),
    sort_order: normalizeNumber(formData.get("sortOrder")),
  })

  if (error) throw new Error(`No se pudo crear la pregunta: ${error.message}`)
  refreshAcademyRoutes()
}

export async function updateExamQuestion(formData: FormData) {
  await requireAcademyAdmin()

  const questionId = readRequiredString(formData, "questionId")
  const questionType = readRequiredString(formData, "questionType")

  if (!["multiple_choice", "text", "file"].includes(questionType)) {
    throw new Error("Tipo de pregunta no válido")
  }

  const questionText = readRequiredString(formData, "questionText")
  let options: string[] | null = null
  let correctOptionIndex: number | null = null

  if (questionType === "multiple_choice") {
    options = parseOptions(formData.get("options"))
    if (!options || options.length < 2) {
      throw new Error("Selección múltiple requiere al menos 2 opciones")
    }
    const rawIdx = normalizeNumber(formData.get("correctOptionIndex"), 0)
    if (rawIdx < 1 || rawIdx > options.length) {
      throw new Error("Número de respuesta correcta fuera de rango")
    }
    correctOptionIndex = rawIdx - 1
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("academy_exam_questions")
    .update({
      question_type: questionType,
      question_text: questionText,
      description: normalizeOptionalText(formData.get("description")),
      options,
      correct_option_index: correctOptionIndex,
      is_required: normalizeCheckbox(formData.get("isRequired")),
      sort_order: normalizeNumber(formData.get("sortOrder")),
    })
    .eq("id", questionId)

  if (error) throw new Error(`No se pudo actualizar la pregunta: ${error.message}`)
  refreshAcademyRoutes()
}

export async function deleteExamQuestion(formData: FormData) {
  await requireAcademyAdmin()

  const questionId = readRequiredString(formData, "questionId")
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("academy_exam_questions")
    .delete()
    .eq("id", questionId)

  if (error) throw new Error(`No se pudo eliminar la pregunta: ${error.message}`)
  refreshAcademyRoutes()
}

// ─── Admin exam grading ───────────────────────────────────────────────────────

export async function gradeExamSubmission(formData: FormData) {
  await requireAcademyAdmin()

  const submissionId = readRequiredString(formData, "submissionId")
  const score = normalizeNumber(formData.get("score"), 0)
  const adminNotes = normalizeOptionalText(formData.get("adminNotes"))
  const supabase = createAdminClient()

  const { data: submission, error: subError } = await supabase
    .from("user_exam_submissions")
    .select("exam_id")
    .eq("id", submissionId)
    .maybeSingle()

  if (subError || !submission) {
    throw new Error("No se encontró la submission")
  }

  const { data: exam, error: examError } = await supabase
    .from("academy_exams")
    .select("passing_score")
    .eq("id", submission.exam_id)
    .maybeSingle()

  if (examError || !exam) {
    throw new Error("No se encontró el examen")
  }

  const passed = score >= exam.passing_score

  const { error } = await supabase
    .from("user_exam_submissions")
    .update({
      status: "graded",
      score,
      passed,
      admin_notes: adminNotes,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", submissionId)

  if (error) throw new Error(`No se pudo calificar el examen: ${error.message}`)
  refreshAdminRoutes()
  revalidatePath("/dashboard")
}

// ─── Consultation actions ─────────────────────────────────────────────────────

export async function answerConsultation(formData: FormData) {
  await requireAcademyAdmin()

  const consultationId = readRequiredString(formData, "consultationId")
  const answer = readRequiredString(formData, "answer")
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("course_consultations")
    .update({
      answer,
      status: "answered",
      answered_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", consultationId)

  if (error) throw new Error(`No se pudo responder la consulta: ${error.message}`)

  refreshAdminRoutes()
  revalidatePath("/dashboard/cursos", "layout")
}

export async function deleteAnyComment(formData: FormData) {
  await requireAcademyAdmin()

  const commentId = readRequiredString(formData, "commentId")
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("chapter_comments")
    .delete()
    .eq("id", commentId)

  if (error) throw new Error(`No se pudo eliminar el comentario: ${error.message}`)

  refreshAdminRoutes()
  revalidatePath("/dashboard/cursos", "layout")
}

export async function deleteConsultation(formData: FormData) {
  await requireAcademyAdmin()

  const consultationId = readRequiredString(formData, "consultationId")
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("course_consultations")
    .delete()
    .eq("id", consultationId)

  if (error) throw new Error(`No se pudo eliminar la consulta: ${error.message}`)

  refreshAdminRoutes()
  revalidatePath("/dashboard/cursos", "layout")
}

export async function deleteChapterFile(formData: FormData) {
  await requireAcademyAdmin()

  const fileId = readRequiredString(formData, "fileId")
  const supabase = createAdminClient()
  const { data: file, error: fileError } = await supabase
    .from("academy_chapter_files")
    .select("storage_path")
    .eq("id", fileId)
    .maybeSingle()

  if (fileError) {
    throw new Error(`No se pudo buscar el archivo: ${fileError.message}`)
  }

  const { error } = await supabase
    .from("academy_chapter_files")
    .delete()
    .eq("id", fileId)

  if (error) {
    throw new Error(`No se pudo eliminar el archivo: ${error.message}`)
  }

  if (file?.storage_path) {
    await supabase.storage.from(ACADEMY_FILES_BUCKET).remove([file.storage_path])
  }

  refreshAcademyRoutes()
}

// ─── Teacher management (admin only) ─────────────────────────────────────────

export async function createTeacher(formData: FormData) {
  await requireAcademyAdmin()

  const email = readRequiredString(formData, "email")
  const displayName = readRequiredString(formData, "displayName")
  const bio = normalizeOptionalText(formData.get("bio"))

  const supabase = createAdminClient()

  // Find user by email
  const { data: listData } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
  const targetUser = listData?.users?.find((u) => u.email === email)
  if (!targetUser) throw new Error(`No se encontró ningún usuario con el email: ${email}`)

  const { error } = await supabase.from("teachers").upsert(
    { user_id: targetUser.id, display_name: displayName, bio, is_active: true, updated_at: new Date().toISOString() },
    { onConflict: "user_id" },
  )
  if (error) throw new Error(`No se pudo crear el profesor: ${error.message}`)

  refreshAdminRoutes()
}

export async function updateTeacher(formData: FormData) {
  await requireAcademyAdmin()

  const teacherId = readRequiredString(formData, "teacherId")
  const displayName = readRequiredString(formData, "displayName")
  const bio = normalizeOptionalText(formData.get("bio"))
  const avatarUrl = normalizeOptionalText(formData.get("avatarUrl"))

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("teachers")
    .update({ display_name: displayName, bio, avatar_url: avatarUrl, updated_at: new Date().toISOString() })
    .eq("user_id", teacherId)

  if (error) throw new Error(`No se pudo actualizar el profesor: ${error.message}`)
  refreshAdminRoutes()
}

export async function toggleTeacherActive(formData: FormData) {
  await requireAcademyAdmin()

  const teacherId = readRequiredString(formData, "teacherId")
  const isActive = normalizeCheckbox(formData.get("isActive"))

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("teachers")
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("user_id", teacherId)

  if (error) throw new Error(`No se pudo actualizar el estado del profesor: ${error.message}`)
  refreshAdminRoutes()
}

export async function assignTeacherToCourse(formData: FormData) {
  await requireAcademyAdmin()

  const courseId = readRequiredString(formData, "courseId")
  const teacherId = normalizeOptionalText(formData.get("teacherId"))

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("academy_courses")
    .update({ teacher_id: teacherId })
    .eq("id", courseId)

  if (error) throw new Error(`No se pudo asignar el profesor: ${error.message}`)
  refreshAcademyRoutes()
}

// ─── Prompt Library ──────────────────────────────────────────────────────────

export async function createPrompt(formData: FormData) {
  await requireAcademyAdmin()

  const title = readRequiredString(formData, "title")
  const content = readRequiredString(formData, "content")
  const description = normalizeOptionalText(formData.get("description"))
  const category = (formData.get("category") as string)?.trim() || "general"
  const model_tag = normalizeOptionalText(formData.get("model_tag"))
  const is_published = normalizeCheckbox(formData.get("is_published"))

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("academy_prompts")
    .insert({ title, content, description, category, model_tag, is_published })

  if (error) throw new Error(`No se pudo crear el prompt: ${error.message}`)
  revalidatePath("/academia-site/admin")
  revalidatePath("/tools/prompt-library")
}

export async function updatePrompt(formData: FormData) {
  await requireAcademyAdmin()

  const id = readRequiredString(formData, "id")
  const title = readRequiredString(formData, "title")
  const content = readRequiredString(formData, "content")
  const description = normalizeOptionalText(formData.get("description"))
  const category = (formData.get("category") as string)?.trim() || "general"
  const model_tag = normalizeOptionalText(formData.get("model_tag"))
  const is_published = normalizeCheckbox(formData.get("is_published"))

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("academy_prompts")
    .update({ title, content, description, category, model_tag, is_published })
    .eq("id", id)

  if (error) throw new Error(`No se pudo actualizar el prompt: ${error.message}`)
  revalidatePath("/academia-site/admin")
  revalidatePath("/tools/prompt-library")
}

export async function deletePrompt(formData: FormData) {
  await requireAcademyAdmin()

  const id = readRequiredString(formData, "id")

  const supabase = createAdminClient()
  const { error } = await supabase.from("academy_prompts").delete().eq("id", id)

  if (error) throw new Error(`No se pudo eliminar el prompt: ${error.message}`)
  revalidatePath("/academia-site/admin")
  revalidatePath("/tools/prompt-library")
}

// ─── Sector media (SectorBridge en /academia) ───────────────────────────────

const SECTOR_SLUGS = ["inmobiliarias", "pymes", "marketing"] as const
type SectorSlug = (typeof SECTOR_SLUGS)[number]

function isSectorSlug(v: string): v is SectorSlug {
  return (SECTOR_SLUGS as readonly string[]).includes(v)
}

export async function uploadSectorMedia(
  _prev: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  try {
    await requireAcademyAdmin()

    const sector = readRequiredString(formData, "sector")
    if (!isSectorSlug(sector)) return { error: "Sector no válido" }

    const slotIndex = Number.parseInt(readRequiredString(formData, "slotIndex"), 10)
    if (![1, 2, 3].includes(slotIndex)) return { error: "Slot no válido" }

    const file = formData.get("imageFile")
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Selecciona una imagen o vídeo antes de subir." }
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    const { url } = await put(
      `sectors/${sector}-${slotIndex}-${Date.now()}-${safeName}`,
      file,
      { access: "public", contentType: file.type },
    )

    const supabase = createAdminClient()
    const { error } = await supabase
      .from("sector_media_configs")
      .update({ media_url: url, updated_at: new Date().toISOString() })
      .eq("sector", sector)
      .eq("slot_index", slotIndex)

    if (error) return { error: `Error guardando imagen: ${error.message}` }

    refreshAdminRoutes()
    revalidatePath("/academia-site")
    revalidatePath("/academia")
    return {}
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error inesperado al subir." }
  }
}

export async function deleteSectorMedia(formData: FormData) {
  await requireAcademyAdmin()

  const sector = readRequiredString(formData, "sector")
  if (!isSectorSlug(sector)) throw new Error("Sector no válido")

  const slotIndex = Number.parseInt(readRequiredString(formData, "slotIndex"), 10)
  if (![1, 2, 3].includes(slotIndex)) throw new Error("Slot no válido")

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("sector_media_configs")
    .update({ media_url: null, updated_at: new Date().toISOString() })
    .eq("sector", sector)
    .eq("slot_index", slotIndex)

  if (error) throw new Error(`Error borrando imagen: ${error.message}`)

  refreshAdminRoutes()
  revalidatePath("/academia-site")
  revalidatePath("/academia")
}

// ─── Team member photos (TeamSection en /academia) ───────────────────────────

const TEAM_SLUGS = [
  "victor-founder",
  "angel",
  "jorge",
  "christofer",
  "victor-eng",
  "albert",
  "oscar",
  "jesus",
] as const
type TeamSlug = (typeof TEAM_SLUGS)[number]

function isTeamSlug(v: string): v is TeamSlug {
  return (TEAM_SLUGS as readonly string[]).includes(v)
}

export async function uploadTeamPhoto(
  _prev: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  try {
    await requireAcademyAdmin()

    const slug = readRequiredString(formData, "slug")
    if (!isTeamSlug(slug)) return { error: "Slug de miembro no válido" }

    const file = formData.get("imageFile")
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Selecciona una imagen antes de subir." }
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    const { url } = await put(`team/${slug}-${Date.now()}-${safeName}`, file, {
      access: "public",
      contentType: file.type,
    })

    const supabase = createAdminClient()
    const { error } = await supabase
      .from("team_member_photos")
      .update({ photo_url: url, updated_at: new Date().toISOString() })
      .eq("slug", slug)

    if (error) return { error: `Error guardando foto: ${error.message}` }

    refreshAdminRoutes()
    revalidatePath("/academia-site")
    revalidatePath("/academia")
    return {}
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error inesperado al subir." }
  }
}

export async function deleteTeamPhoto(formData: FormData) {
  await requireAcademyAdmin()

  const slug = readRequiredString(formData, "slug")
  if (!isTeamSlug(slug)) throw new Error("Slug no válido")

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("team_member_photos")
    .update({ photo_url: null, updated_at: new Date().toISOString() })
    .eq("slug", slug)

  if (error) throw new Error(`Error borrando foto: ${error.message}`)

  refreshAdminRoutes()
  revalidatePath("/academia-site")
  revalidatePath("/academia")
}

// ─── Contact request actions ──────────────────────────────────────────────────

export async function replyToContact(formData: FormData) {
  await requireAcademyAdmin()

  const requestId = readRequiredString(formData, "requestId")
  const reply = readRequiredString(formData, "reply")

  const supabase = createAdminClient()

  const { data: request, error: fetchError } = await supabase
    .from("contact_requests")
    .select("email, name, message")
    .eq("id", requestId)
    .single()

  if (fetchError || !request) throw new Error("No se encontró el mensaje de contacto")

  const { sendContactReply } = await import("@/lib/email")
  await sendContactReply({
    to: request.email as string,
    toName: request.name as string,
    replyBody: reply,
    originalMessage: request.message as string,
    originalName: request.name as string,
  })

  const { error } = await supabase
    .from("contact_requests")
    .update({
      admin_reply: reply,
      status: "replied",
      replied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId)

  if (error) throw new Error(`No se pudo actualizar el mensaje: ${error.message}`)

  refreshAdminRoutes()
}

export async function deleteContactRequest(formData: FormData) {
  await requireAcademyAdmin()

  const requestId = readRequiredString(formData, "requestId")
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("contact_requests")
    .delete()
    .eq("id", requestId)

  if (error) throw new Error(`No se pudo eliminar el mensaje: ${error.message}`)

  refreshAdminRoutes()
}

// ─── SEO Doctor — aprobar/rechazar/auto-aplicar suggestions ───────────────

/**
 * Aprueba una suggestion. Si la categoría es 'meta' o 'schema', auto-aplica
 * a seo_overrides en el mismo paso (UPSERT por page_path). Para otras
 * categorías solo marca como 'approved' (queda como nota para humano).
 */
export async function approveSeoSuggestion(formData: FormData) {
  await requireAcademyAdmin()
  const id = readRequiredString(formData, "suggestionId")

  const supabase = createAdminClient()
  const { data: suggestion, error: fetchErr } = await supabase
    .from("seo_suggestions")
    .select("id, page_path, category, field, proposed_value, status")
    .eq("id", id)
    .maybeSingle()

  if (fetchErr || !suggestion) {
    throw new Error("Suggestion no encontrada")
  }

  const { page_path, category, field, proposed_value } = suggestion as {
    page_path: string
    category: string
    field: string | null
    proposed_value: string | null
  }

  const isAutoApplicable = category === "meta" || category === "schema"
  const newStatus = isAutoApplicable ? "applied" : "approved"
  const appliedAt = isAutoApplicable ? new Date().toISOString() : null

  if (isAutoApplicable && proposed_value !== null) {
    const overrideUpdate: Record<string, unknown> = {
      page_path,
      updated_at: new Date().toISOString(),
      updated_by: `auto-from-suggestion-${id}`,
    }

    if (category === "meta") {
      const allowedFields = new Set(["title", "description", "og_image_url", "canonical_url"])
      if (field && allowedFields.has(field)) {
        overrideUpdate[field] = proposed_value
      }
    } else if (category === "schema") {
      try {
        overrideUpdate.jsonld = JSON.parse(proposed_value)
      } catch {
        throw new Error("proposed_value no es JSON válido (categoría schema espera JSON-LD)")
      }
    }

    const { error: upsertErr } = await supabase
      .from("seo_overrides")
      .upsert(overrideUpdate, { onConflict: "page_path" })

    if (upsertErr) throw new Error(`No se pudo aplicar el override: ${upsertErr.message}`)
  }

  const { error: updateErr } = await supabase
    .from("seo_suggestions")
    .update({ status: newStatus, applied_at: appliedAt })
    .eq("id", id)

  if (updateErr) throw new Error(`No se pudo marcar como ${newStatus}: ${updateErr.message}`)

  refreshAdminRoutes()
  if (isAutoApplicable && page_path.startsWith("/cursos/")) {
    revalidatePath(page_path)
    revalidatePath(`/academia-site${page_path}`)
  }
}

export async function rejectSeoSuggestion(formData: FormData) {
  await requireAcademyAdmin()
  const id = readRequiredString(formData, "suggestionId")
  const reason = normalizeOptionalText(formData.get("reason"))

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("seo_suggestions")
    .update({ status: "rejected", rejected_reason: reason })
    .eq("id", id)

  if (error) throw new Error(`No se pudo rechazar: ${error.message}`)
  refreshAdminRoutes()
}