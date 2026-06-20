"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

const ACADEMY_EXAM_ANSWERS_BUCKET = "academy-exam-answers"

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key)
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Falta el campo ${key}`)
  }
  return value.trim()
}

async function requireUserId() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login?next=/dashboard")
  }

  return user.id
}

async function getPublishedChapter(chapterId: string) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("academy_chapters")
    .select("id, course_id, academy_courses!inner(id, slug, is_published)")
    .eq("id", chapterId)
    .eq("is_published", true)
    .eq("academy_courses.is_published", true)
    .maybeSingle()

  if (error) {
    throw new Error(`No se pudo validar el capítulo: ${error.message}`)
  }

  if (!data) {
    throw new Error("El capítulo no existe o no está publicado")
  }

  const chapter = data as unknown as {
    id: string
    course_id: string
    academy_courses: { id: string; slug: string; is_published: boolean } | { id: string; slug: string; is_published: boolean }[]
  }

  return {
    ...chapter,
    academy_courses: Array.isArray(chapter.academy_courses)
      ? chapter.academy_courses[0]
      : chapter.academy_courses,
  }
}

export async function markChapterWatched(formData: FormData) {
  const userId = await requireUserId()
  const chapterId = readRequiredString(formData, "chapterId")
  const chapter = await getPublishedChapter(chapterId)
  const supabase = createAdminClient()
  const now = new Date().toISOString()

  const { error: chapterProgressError } = await supabase
    .from("user_chapter_progress")
    .upsert(
      {
        user_id: userId,
        chapter_id: chapter.id,
        course_id: chapter.course_id,
        last_watched_at: now,
      },
      { onConflict: "user_id,chapter_id" },
    )

  if (chapterProgressError) {
    throw new Error(
      `No se pudo actualizar el avance del capítulo: ${chapterProgressError.message}`,
    )
  }

  const { error: courseProgressError } = await supabase
    .from("user_course_progress")
    .upsert(
      {
        user_id: userId,
        course_id: chapter.course_id,
        last_chapter_id: chapter.id,
      },
      { onConflict: "user_id,course_id" },
    )

  if (courseProgressError) {
    throw new Error(
      `No se pudo actualizar el avance del curso: ${courseProgressError.message}`,
    )
  }

  revalidatePath("/dashboard")
  revalidatePath(`/dashboard/cursos/${chapter.academy_courses.slug}`)
}

export async function completeChapter(formData: FormData) {
  const userId = await requireUserId()
  const chapterId = readRequiredString(formData, "chapterId")
  const chapter = await getPublishedChapter(chapterId)
  const supabase = createAdminClient()
  const now = new Date().toISOString()

  const { error: chapterProgressError } = await supabase
    .from("user_chapter_progress")
    .upsert(
      {
        user_id: userId,
        chapter_id: chapter.id,
        course_id: chapter.course_id,
        completed_at: now,
        last_watched_at: now,
      },
      { onConflict: "user_id,chapter_id" },
    )

  if (chapterProgressError) {
    throw new Error(
      `No se pudo completar el capítulo: ${chapterProgressError.message}`,
    )
  }

  const { count: totalChapters, error: totalError } = await supabase
    .from("academy_chapters")
    .select("id", { count: "exact", head: true })
    .eq("course_id", chapter.course_id)
    .eq("is_published", true)

  if (totalError) {
    throw new Error(`No se pudo calcular el total de capítulos: ${totalError.message}`)
  }

  const { count: completedChapters, error: completedError } = await supabase
    .from("user_chapter_progress")
    .select("chapter_id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("course_id", chapter.course_id)
    .not("completed_at", "is", null)

  if (completedError) {
    throw new Error(`No se pudo calcular el progreso: ${completedError.message}`)
  }

  const courseCompleted = (totalChapters ?? 0) > 0 && totalChapters === completedChapters

  const { error: courseProgressError } = await supabase
    .from("user_course_progress")
    .upsert(
      {
        user_id: userId,
        course_id: chapter.course_id,
        last_chapter_id: chapter.id,
        completed_at: courseCompleted ? now : null,
      },
      { onConflict: "user_id,course_id" },
    )

  if (courseProgressError) {
    throw new Error(
      `No se pudo actualizar el progreso del curso: ${courseProgressError.message}`,
    )
  }

  revalidatePath("/dashboard")
  revalidatePath(`/dashboard/cursos/${chapter.academy_courses.slug}`)
}

// ─── Exam submission ──────────────────────────────────────────────────────────

export async function submitExam(formData: FormData) {
  const userId = await requireUserId()
  const examId = readRequiredString(formData, "examId")
  const supabase = createAdminClient()

  // Validate exam is published and belongs to a published chapter/course
  const { data: exam, error: examError } = await supabase
    .from("academy_exams")
    .select(
      "id, passing_score, is_published, academy_exam_questions(id, question_type, correct_option_index, is_required)",
    )
    .eq("id", examId)
    .eq("is_published", true)
    .maybeSingle()

  if (examError || !exam) {
    throw new Error("El examen no existe o no está disponible")
  }

  const questions = exam.academy_exam_questions ?? []

  // Determine if auto-grade applies (all MC) or needs review
  const hasMC = questions.some((q) => q.question_type === "multiple_choice")
  const hasManual = questions.some(
    (q) => q.question_type === "text" || q.question_type === "file",
  )
  const autoGrade = hasMC && !hasManual

  // Count correct MC answers
  let correctCount = 0
  const mcQuestions = questions.filter((q) => q.question_type === "multiple_choice")
  for (const q of mcQuestions) {
    const raw = formData.get(`question_${q.id}`)
    const selected = typeof raw === "string" ? parseInt(raw, 10) : -1
    if (!Number.isNaN(selected) && selected === q.correct_option_index) {
      correctCount++
    }
  }

  const score = autoGrade && questions.length > 0
    ? Math.round((correctCount / questions.length) * 100)
    : null
  const passed = score !== null ? score >= exam.passing_score : null
  const status = autoGrade ? "graded" : "pending_review"
  const now = new Date().toISOString()

  // Upsert submission (allows retry by overwriting)
  const { data: submission, error: subError } = await supabase
    .from("user_exam_submissions")
    .upsert(
      {
        user_id: userId,
        exam_id: examId,
        status,
        score,
        passed,
        admin_notes: null,
        reviewed_at: autoGrade ? now : null,
        submitted_at: now,
      },
      { onConflict: "user_id,exam_id" },
    )
    .select("id")
    .single()

  if (subError || !submission) {
    throw new Error(`No se pudo guardar el examen: ${subError?.message}`)
  }

  // Delete previous answers so retry is clean
  await supabase.from("user_exam_answers").delete().eq("submission_id", submission.id)

  // Insert new answers
  const answersToInsert: {
    submission_id: string
    question_id: string
    selected_option_index?: number | null
    text_answer?: string | null
    file_storage_path?: string | null
    file_name?: string | null
  }[] = []

  for (const q of questions) {
    if (q.question_type === "multiple_choice") {
      const raw = formData.get(`question_${q.id}`)
      const selected = typeof raw === "string" ? parseInt(raw, 10) : null
      answersToInsert.push({
        submission_id: submission.id,
        question_id: q.id,
        selected_option_index: Number.isFinite(selected as number) ? (selected as number) : null,
      })
    } else if (q.question_type === "text") {
      const text = formData.get(`question_${q.id}`)
      answersToInsert.push({
        submission_id: submission.id,
        question_id: q.id,
        text_answer: typeof text === "string" && text.trim() ? text.trim() : null,
      })
    } else if (q.question_type === "file") {
      const file = formData.get(`question_${q.id}`)
      let storagePath: string | null = null
      let fileName: string | null = null

      if (file instanceof File && file.size > 0) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
        storagePath = `${examId}/${userId}/${q.id}/${Date.now()}-${safeName}`
        fileName = file.name

        const { error: uploadError } = await supabase.storage
          .from(ACADEMY_EXAM_ANSWERS_BUCKET)
          .upload(storagePath, file, { upsert: true, contentType: file.type })

        if (uploadError) {
          throw new Error(`No se pudo subir el archivo: ${uploadError.message}`)
        }
      }

      answersToInsert.push({
        submission_id: submission.id,
        question_id: q.id,
        file_storage_path: storagePath,
        file_name: fileName,
      })
    }
  }

  if (answersToInsert.length > 0) {
    const { error: answersError } = await supabase
      .from("user_exam_answers")
      .insert(answersToInsert)

    if (answersError) {
      throw new Error(`No se pudieron guardar las respuestas: ${answersError.message}`)
    }
  }

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/cursos", "layout")
}

// ─── Comments ────────────────────────────────────────────────────────────────

export async function postComment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect("/auth/login?next=/dashboard")

  const chapterId = readRequiredString(formData, "chapterId")
  const courseId = readRequiredString(formData, "courseId")
  const content = readRequiredString(formData, "content")

  const adminClient = createAdminClient()
  const { error } = await adminClient.from("chapter_comments").insert({
    user_id: user.id,
    chapter_id: chapterId,
    course_id: courseId,
    author_email: user.email ?? user.id,
    content,
  })

  if (error) throw new Error(`No se pudo publicar el comentario: ${error.message}`)
  revalidatePath("/dashboard/cursos", "layout")
}

export async function deleteOwnComment(formData: FormData) {
  const userId = await requireUserId()
  const commentId = readRequiredString(formData, "commentId")
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("chapter_comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", userId)

  if (error) throw new Error(`No se pudo eliminar el comentario: ${error.message}`)
  revalidatePath("/dashboard/cursos", "layout")
}

// ─── Consultations ────────────────────────────────────────────────────────────

export async function submitConsultation(formData: FormData) {
  const userId = await requireUserId()
  const courseId = readRequiredString(formData, "courseId")
  const question = readRequiredString(formData, "question")
  const chapterId = formData.get("chapterId")
  const supabase = createAdminClient()

  const { error } = await supabase.from("course_consultations").insert({
    user_id: userId,
    course_id: courseId,
    chapter_id: typeof chapterId === "string" && chapterId ? chapterId : null,
    question,
  })

  if (error) throw new Error(`No se pudo enviar la consulta: ${error.message}`)

  revalidatePath("/dashboard/cursos", "layout")
}

export async function retryExam(formData: FormData) {
  const userId = await requireUserId()
  const examId = readRequiredString(formData, "examId")
  const supabase = createAdminClient()

  // Only allow retry if submission is graded and failed
  const { data: submission, error } = await supabase
    .from("user_exam_submissions")
    .select("id, status, passed")
    .eq("user_id", userId)
    .eq("exam_id", examId)
    .maybeSingle()

  if (error) throw new Error(`No se pudo verificar el examen: ${error.message}`)

  if (!submission) throw new Error("No hay un envío anterior para reintentar")
  if (submission.status !== "graded") throw new Error("El examen todavía está en revisión")
  if (submission.passed) throw new Error("Ya aprobaste este examen")

  // Delete submission (answers cascade)
  const { error: deleteError } = await supabase
    .from("user_exam_submissions")
    .delete()
    .eq("id", submission.id)

  if (deleteError) throw new Error(`No se pudo reiniciar el examen: ${deleteError.message}`)

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/cursos", "layout")
}
