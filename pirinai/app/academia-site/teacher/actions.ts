"use server"

import { revalidatePath } from "next/cache"

import { requireAcademyTeacher } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"

const ACADEMY_FILES_BUCKET = "academy-files"
const ACADEMY_VIDEOS_BUCKET = "academy-videos"

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key)
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Falta el campo ${key}`)
  }
  return value.trim()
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
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function refreshTeacherRoutes() {
  revalidatePath("/academia-site/teacher")
  revalidatePath("/dashboard")
  revalidatePath("/cursos")
}

// ─── Ownership guards ─────────────────────────────────────────────────────────

async function assertCourseTeacher(
  supabase: ReturnType<typeof createAdminClient>,
  courseId: string,
  userId: string,
) {
  const { data } = await supabase
    .from("academy_courses")
    .select("teacher_id")
    .eq("id", courseId)
    .maybeSingle()
  if (!data || data.teacher_id !== userId) throw new Error("Sin acceso a este curso")
}

async function assertChapterTeacher(
  supabase: ReturnType<typeof createAdminClient>,
  chapterId: string,
  userId: string,
) {
  const { data } = await supabase
    .from("academy_chapters")
    .select("course_id")
    .eq("id", chapterId)
    .maybeSingle()
  if (!data) throw new Error("Capítulo no encontrado")
  await assertCourseTeacher(supabase, data.course_id, userId)
}

async function assertExamTeacher(
  supabase: ReturnType<typeof createAdminClient>,
  examId: string,
  userId: string,
) {
  const { data } = await supabase
    .from("academy_exams")
    .select("chapter_id")
    .eq("id", examId)
    .maybeSingle()
  if (!data) throw new Error("Examen no encontrado")
  await assertChapterTeacher(supabase, data.chapter_id, userId)
}

async function assertQuestionTeacher(
  supabase: ReturnType<typeof createAdminClient>,
  questionId: string,
  userId: string,
) {
  const { data } = await supabase
    .from("academy_exam_questions")
    .select("exam_id")
    .eq("id", questionId)
    .maybeSingle()
  if (!data) throw new Error("Pregunta no encontrada")
  await assertExamTeacher(supabase, data.exam_id, userId)
}

// ─── Profile ──────────────────────────────────────────────────────────────────

export async function updateMyProfile(formData: FormData) {
  const user = await requireAcademyTeacher()
  const displayName = readRequiredString(formData, "displayName")
  const bio = normalizeOptionalText(formData.get("bio"))
  const avatarUrl = normalizeOptionalText(formData.get("avatarUrl"))

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("teachers")
    .update({
      display_name: displayName,
      bio,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id)

  if (error) throw new Error(`No se pudo actualizar el perfil: ${error.message}`)
  refreshTeacherRoutes()
}

// ─── Course actions ───────────────────────────────────────────────────────────

export async function createMyCourse(formData: FormData) {
  const user = await requireAcademyTeacher()

  const name = readRequiredString(formData, "name")
  const slugInput = normalizeOptionalText(formData.get("slug"))
  const slug = slugify(slugInput ?? name)

  if (!slug) throw new Error("No se pudo generar un slug válido para el curso")

  const supabase = createAdminClient()
  const { error } = await supabase.from("academy_courses").insert({
    name,
    slug,
    description: normalizeOptionalText(formData.get("description")),
    is_published: normalizeCheckbox(formData.get("isPublished")),
    sort_order: normalizeNumber(formData.get("sortOrder")),
    teacher_id: user.id,
  })

  if (error) throw new Error(`No se pudo crear el curso: ${error.message}`)
  refreshTeacherRoutes()
}

export async function updateMyCourse(formData: FormData) {
  const user = await requireAcademyTeacher()
  const courseId = readRequiredString(formData, "courseId")
  const supabase = createAdminClient()
  await assertCourseTeacher(supabase, courseId, user.id)

  const name = readRequiredString(formData, "name")
  const slug = slugify(readRequiredString(formData, "slug"))
  if (!slug) throw new Error("El slug del curso no es válido")

  const { error } = await supabase
    .from("academy_courses")
    .update({
      name,
      slug,
      description: normalizeOptionalText(formData.get("description")),
      is_published: normalizeCheckbox(formData.get("isPublished")),
      sort_order: normalizeNumber(formData.get("sortOrder")),
    })
    .eq("id", courseId)

  if (error) throw new Error(`No se pudo actualizar el curso: ${error.message}`)
  refreshTeacherRoutes()
}

export async function deleteMyCourse(formData: FormData) {
  const user = await requireAcademyTeacher()
  const courseId = readRequiredString(formData, "courseId")
  const supabase = createAdminClient()
  await assertCourseTeacher(supabase, courseId, user.id)

  const { error } = await supabase.from("academy_courses").delete().eq("id", courseId)
  if (error) throw new Error(`No se pudo eliminar el curso: ${error.message}`)
  refreshTeacherRoutes()
}

// ─── Chapter actions ──────────────────────────────────────────────────────────

export async function createMyChapter(formData: FormData) {
  const user = await requireAcademyTeacher()
  const courseId = readRequiredString(formData, "courseId")
  const supabase = createAdminClient()
  await assertCourseTeacher(supabase, courseId, user.id)

  const name = readRequiredString(formData, "name")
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
    throw new Error(`No se pudo crear el capítulo: ${error.message}`)
  }

  refreshTeacherRoutes()
}

export async function updateMyChapter(formData: FormData) {
  const user = await requireAcademyTeacher()
  const chapterId = readRequiredString(formData, "chapterId")
  const supabase = createAdminClient()
  await assertChapterTeacher(supabase, chapterId, user.id)

  const name = readRequiredString(formData, "name")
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
    throw new Error(`No se pudo actualizar el capítulo: ${error.message}`)
  }

  refreshTeacherRoutes()
}

export async function deleteMyChapterVideo(formData: FormData) {
  const user = await requireAcademyTeacher()
  const chapterId = readRequiredString(formData, "chapterId")
  const supabase = createAdminClient()
  await assertChapterTeacher(supabase, chapterId, user.id)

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

  refreshTeacherRoutes()
}

export async function deleteMyChapter(formData: FormData) {
  const user = await requireAcademyTeacher()
  const chapterId = readRequiredString(formData, "chapterId")
  const supabase = createAdminClient()
  await assertChapterTeacher(supabase, chapterId, user.id)

  const { error } = await supabase.from("academy_chapters").delete().eq("id", chapterId)
  if (error) throw new Error(`No se pudo eliminar el capítulo: ${error.message}`)
  refreshTeacherRoutes()
}

// ─── Chapter file actions ─────────────────────────────────────────────────────

export async function addMyChapterFile(formData: FormData) {
  const user = await requireAcademyTeacher()
  const chapterId = readRequiredString(formData, "chapterId")
  const supabase = createAdminClient()
  await assertChapterTeacher(supabase, chapterId, user.id)

  const name = readRequiredString(formData, "name")
  const fileUrl = normalizeOptionalText(formData.get("fileUrl"))
  const uploadedFile = formData.get("file")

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
    if (uploadError) throw new Error(`No se pudo subir el archivo: ${uploadError.message}`)
  }

  if (!fileUrl && !storagePath) throw new Error("Adjunta un archivo o pega una URL")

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

  refreshTeacherRoutes()
}

export async function deleteMyChapterFile(formData: FormData) {
  const user = await requireAcademyTeacher()
  const fileId = readRequiredString(formData, "fileId")
  const supabase = createAdminClient()

  const { data: file, error: fileError } = await supabase
    .from("academy_chapter_files")
    .select("chapter_id, storage_path")
    .eq("id", fileId)
    .maybeSingle()

  if (fileError || !file) throw new Error("Archivo no encontrado")
  await assertChapterTeacher(supabase, file.chapter_id, user.id)

  const { error } = await supabase.from("academy_chapter_files").delete().eq("id", fileId)
  if (error) throw new Error(`No se pudo eliminar el archivo: ${error.message}`)

  if (file.storage_path) {
    await supabase.storage.from(ACADEMY_FILES_BUCKET).remove([file.storage_path])
  }

  refreshTeacherRoutes()
}

// ─── Exam actions ─────────────────────────────────────────────────────────────

export async function createMyExam(formData: FormData) {
  const user = await requireAcademyTeacher()
  const chapterId = readRequiredString(formData, "chapterId")
  const supabase = createAdminClient()
  await assertChapterTeacher(supabase, chapterId, user.id)

  const { error } = await supabase.from("academy_exams").insert({
    chapter_id: chapterId,
    title: readRequiredString(formData, "title"),
    description: normalizeOptionalText(formData.get("description")),
    passing_score: normalizeNumber(formData.get("passingScore"), 70),
    is_published: normalizeCheckbox(formData.get("isPublished")),
  })

  if (error) throw new Error(`No se pudo crear el examen: ${error.message}`)
  refreshTeacherRoutes()
}

export async function updateMyExam(formData: FormData) {
  const user = await requireAcademyTeacher()
  const examId = readRequiredString(formData, "examId")
  const supabase = createAdminClient()
  await assertExamTeacher(supabase, examId, user.id)

  const { error } = await supabase
    .from("academy_exams")
    .update({
      title: readRequiredString(formData, "title"),
      description: normalizeOptionalText(formData.get("description")),
      passing_score: normalizeNumber(formData.get("passingScore"), 70),
      is_published: normalizeCheckbox(formData.get("isPublished")),
    })
    .eq("id", examId)

  if (error) throw new Error(`No se pudo actualizar el examen: ${error.message}`)
  refreshTeacherRoutes()
}

export async function deleteMyExam(formData: FormData) {
  const user = await requireAcademyTeacher()
  const examId = readRequiredString(formData, "examId")
  const supabase = createAdminClient()
  await assertExamTeacher(supabase, examId, user.id)

  const { error } = await supabase.from("academy_exams").delete().eq("id", examId)
  if (error) throw new Error(`No se pudo eliminar el examen: ${error.message}`)
  refreshTeacherRoutes()
}

// ─── Exam question actions ────────────────────────────────────────────────────

function parseOptions(raw: FormDataEntryValue | null): string[] | null {
  if (typeof raw !== "string" || !raw.trim()) return null
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean)
  return lines.length > 0 ? lines : null
}

export async function createMyExamQuestion(formData: FormData) {
  const user = await requireAcademyTeacher()
  const examId = readRequiredString(formData, "examId")
  const supabase = createAdminClient()
  await assertExamTeacher(supabase, examId, user.id)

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
  refreshTeacherRoutes()
}

export async function updateMyExamQuestion(formData: FormData) {
  const user = await requireAcademyTeacher()
  const questionId = readRequiredString(formData, "questionId")
  const supabase = createAdminClient()
  await assertQuestionTeacher(supabase, questionId, user.id)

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
  refreshTeacherRoutes()
}

export async function deleteMyExamQuestion(formData: FormData) {
  const user = await requireAcademyTeacher()
  const questionId = readRequiredString(formData, "questionId")
  const supabase = createAdminClient()
  await assertQuestionTeacher(supabase, questionId, user.id)

  const { error } = await supabase
    .from("academy_exam_questions")
    .delete()
    .eq("id", questionId)

  if (error) throw new Error(`No se pudo eliminar la pregunta: ${error.message}`)
  refreshTeacherRoutes()
}

// ─── Exam grading ─────────────────────────────────────────────────────────────

export async function gradeMyExamSubmission(formData: FormData) {
  const user = await requireAcademyTeacher()
  const submissionId = readRequiredString(formData, "submissionId")
  const score = normalizeNumber(formData.get("score"), 0)
  const adminNotes = normalizeOptionalText(formData.get("adminNotes"))
  const supabase = createAdminClient()

  const { data: submission, error: subError } = await supabase
    .from("user_exam_submissions")
    .select("exam_id")
    .eq("id", submissionId)
    .maybeSingle()

  if (subError || !submission) throw new Error("No se encontró la submission")
  await assertExamTeacher(supabase, submission.exam_id, user.id)

  const { data: exam, error: examError } = await supabase
    .from("academy_exams")
    .select("passing_score")
    .eq("id", submission.exam_id)
    .maybeSingle()

  if (examError || !exam) throw new Error("No se encontró el examen")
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
  refreshTeacherRoutes()
  revalidatePath("/dashboard")
}

// ─── Consultation actions ─────────────────────────────────────────────────────

export async function answerMyConsultation(formData: FormData) {
  const user = await requireAcademyTeacher()
  const consultationId = readRequiredString(formData, "consultationId")
  const answer = readRequiredString(formData, "answer")
  const supabase = createAdminClient()

  const { data: consultation } = await supabase
    .from("course_consultations")
    .select("course_id")
    .eq("id", consultationId)
    .maybeSingle()

  if (!consultation) throw new Error("Consulta no encontrada")
  await assertCourseTeacher(supabase, consultation.course_id, user.id)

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
  refreshTeacherRoutes()
  revalidatePath("/dashboard/cursos", "layout")
}

export async function deleteMyConsultation(formData: FormData) {
  const user = await requireAcademyTeacher()
  const consultationId = readRequiredString(formData, "consultationId")
  const supabase = createAdminClient()

  const { data: consultation } = await supabase
    .from("course_consultations")
    .select("course_id")
    .eq("id", consultationId)
    .maybeSingle()

  if (!consultation) throw new Error("Consulta no encontrada")
  await assertCourseTeacher(supabase, consultation.course_id, user.id)

  const { error } = await supabase
    .from("course_consultations")
    .delete()
    .eq("id", consultationId)

  if (error) throw new Error(`No se pudo eliminar la consulta: ${error.message}`)
  refreshTeacherRoutes()
  revalidatePath("/dashboard/cursos", "layout")
}

// ─── Comment moderation ───────────────────────────────────────────────────────

export async function deleteMyComment(formData: FormData) {
  const user = await requireAcademyTeacher()
  const commentId = readRequiredString(formData, "commentId")
  const supabase = createAdminClient()

  const { data: comment } = await supabase
    .from("chapter_comments")
    .select("course_id")
    .eq("id", commentId)
    .maybeSingle()

  if (!comment) throw new Error("Comentario no encontrado")
  await assertCourseTeacher(supabase, comment.course_id, user.id)

  const { error } = await supabase.from("chapter_comments").delete().eq("id", commentId)
  if (error) throw new Error(`No se pudo eliminar el comentario: ${error.message}`)

  refreshTeacherRoutes()
  revalidatePath("/dashboard/cursos", "layout")
}
