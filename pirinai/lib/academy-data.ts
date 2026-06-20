import "server-only"

import { createAdminClient } from "@/lib/supabase/admin"
import type {
  AcademyChapter,
  AcademyCourse,
  AcademyExam,
  AcademyExamQuestion,
  ChapterComment,
  CourseConsultation,
  CourseWithProgress,
  MarketingPageConfig,
  PendingConsultation,
  PendingExamSubmission,
  SectorMediaConfig,
  SeoAuditRun,
  SeoSuggestion,
  SeoSuggestionCategory,
  Teacher,
  TeacherWithEmail,
  TeamMemberPhoto,
  UserChapterProgress,
  UserCourseProgress,
  UserExamAnswer,
  UserExamSubmission,
  UseCaseConfig,
} from "@/lib/academy-types"

const ACADEMY_FILES_BUCKET = "academy-files"
const ACADEMY_VIDEOS_BUCKET = "academy-videos"
const ACADEMY_EXAM_ANSWERS_BUCKET = "academy-exam-answers"

const courseSelect = `
  id,
  slug,
  name,
  description,
  cover_image_url,
  teacher_id,
  teachers (
    user_id,
    display_name,
    bio,
    avatar_url
  ),
  is_published,
  sort_order,
  price_cents,
  created_at,
  updated_at,
  academy_chapters (
    id,
    course_id,
    name,
    description,
    video_storage_path,
    content_html,
    is_published,
    sort_order,
    created_at,
    updated_at,
    academy_chapter_files (
      id,
      chapter_id,
      name,
      file_url,
      storage_path,
      mime_type,
      file_size,
      sort_order,
      created_at
    ),
    academy_exams (
      id,
      chapter_id,
      title,
      description,
      passing_score,
      is_published,
      sort_order,
      created_at,
      updated_at,
      academy_exam_questions (
        id,
        exam_id,
        question_type,
        question_text,
        description,
        options,
        correct_option_index,
        is_required,
        sort_order,
        created_at,
        updated_at
      )
    )
  )
`

function sortExamQuestions(exam: AcademyExam): AcademyExam {
  return {
    ...exam,
    academy_exam_questions: [...(exam.academy_exam_questions ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at),
    ),
  }
}

function sortCourseRelations(course: AcademyCourse): AcademyCourse {
  const chapters = [...(course.academy_chapters ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
    .map((chapter) => ({
      ...chapter,
      academy_chapter_files: [...(chapter.academy_chapter_files ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at),
      ),
      academy_exams: [...(chapter.academy_exams ?? [])].map(sortExamQuestions),
    }))

  return { ...course, academy_chapters: chapters }
}

type AdminSupabaseClient = ReturnType<typeof createAdminClient>

/**
 * Sustituye marcadores `ASSET:<path>` dentro del HTML del capítulo por URLs
 * firmadas (TTL 2h) del bucket privado academy-files. Si un path no se puede
 * firmar (no existe, error de storage), el marker se deja intacto — nunca
 * reemplazamos por `undefined` para no romper el HTML servido al iframe.
 */
async function signEmbeddedAssets(
  html: string,
  supabase: AdminSupabaseClient,
): Promise<string> {
  if (!html || !html.includes("ASSET:")) return html

  const regex = /ASSET:([a-zA-Z0-9._/-]+)/g
  const paths = new Set<string>()
  let match: RegExpExecArray | null
  while ((match = regex.exec(html)) !== null) {
    paths.add(match[1])
  }
  if (paths.size === 0) return html

  const signed = await Promise.all(
    Array.from(paths).map(async (path) => {
      const { data, error } = await supabase.storage
        .from(ACADEMY_FILES_BUCKET)
        .createSignedUrl(path, 60 * 60 * 2)
      return { path, url: error ? null : data?.signedUrl ?? null }
    }),
  )

  const urlByPath = new Map<string, string>()
  for (const { path, url } of signed) {
    if (url) urlByPath.set(path, url)
  }

  return html.replace(regex, (full, p1: string) => urlByPath.get(p1) ?? full)
}

async function withSignedChapterFiles(course: AcademyCourse): Promise<AcademyCourse> {
  const supabase = createAdminClient()
  const chapters = await Promise.all(
    (course.academy_chapters ?? []).map(async (chapter) => {
      let videoStoragePath = chapter.video_storage_path
      if (videoStoragePath) {
        const { data } = await supabase.storage
          .from(ACADEMY_VIDEOS_BUCKET)
          .createSignedUrl(videoStoragePath, 60 * 60 * 2)
        if (data?.signedUrl) videoStoragePath = data.signedUrl
      }

      const files = await Promise.all(
        (chapter.academy_chapter_files ?? []).map(async (file) => {
          if (!file.storage_path) return file

          const { data } = await supabase.storage
            .from(ACADEMY_FILES_BUCKET)
            .createSignedUrl(file.storage_path, 60 * 60)

          return {
            ...file,
            file_url: data?.signedUrl ?? file.file_url,
          }
        }),
      )

      const contentHtml = chapter.content_html
        ? await signEmbeddedAssets(chapter.content_html, supabase)
        : chapter.content_html

      return {
        ...chapter,
        video_storage_path: videoStoragePath,
        content_html: contentHtml,
        academy_chapter_files: files,
      }
    }),
  )

  return { ...course, academy_chapters: chapters }
}

export async function getAdminCourses(): Promise<AcademyCourse[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("academy_courses")
    .select(courseSelect)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })

  if (error) {
    throw new Error(`No se pudieron cargar los cursos: ${error.message}`)
  }

  return ((data ?? []) as unknown as AcademyCourse[]).map(sortCourseRelations)
}

export async function getPublishedCoursesWithProgress(
  userId: string,
): Promise<CourseWithProgress[]> {
  const supabase = createAdminClient()

  const { data: coursesData, error: coursesError } = await supabase
    .from("academy_courses")
    .select(courseSelect)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })

  if (coursesError) {
    throw new Error(`No se pudieron cargar los cursos: ${coursesError.message}`)
  }

  const courses = await Promise.all(((coursesData ?? []) as unknown as AcademyCourse[])
    .map(sortCourseRelations)
    .map((course) => ({
      ...course,
      academy_chapters: (course.academy_chapters ?? [])
        .filter((chapter) => chapter.is_published)
        .map((chapter) => ({
          ...chapter,
          academy_exams: (chapter.academy_exams ?? []).filter((exam) => exam.is_published),
        })),
    }))
    .map(withSignedChapterFiles))

  const courseIds = courses.map((course) => course.id)
  const { data: courseProgressData, error: courseProgressError } = courseIds.length
    ? await supabase
        .from("user_course_progress")
        .select("user_id, course_id, last_chapter_id, completed_at, created_at, updated_at")
        .eq("user_id", userId)
        .in("course_id", courseIds)
    : { data: [], error: null }

  if (courseProgressError) {
    throw new Error(
      `No se pudo cargar el progreso de cursos: ${courseProgressError.message}`,
    )
  }

  const { data: chapterProgressData, error: chapterProgressError } = courseIds.length
    ? await supabase
        .from("user_chapter_progress")
        .select("user_id, chapter_id, course_id, completed_at, last_watched_at, created_at, updated_at")
        .eq("user_id", userId)
        .in("course_id", courseIds)
    : { data: [], error: null }

  if (chapterProgressError) {
    throw new Error(
      `No se pudo cargar el progreso de capítulos: ${chapterProgressError.message}`,
    )
  }

  const courseProgressById = new Map(
    ((courseProgressData ?? []) as UserCourseProgress[]).map((progress) => [
      progress.course_id,
      progress,
    ]),
  )
  const chapterProgressById = new Map(
    ((chapterProgressData ?? []) as UserChapterProgress[]).map((progress) => [
      progress.chapter_id,
      progress,
    ]),
  )

  return courses.map((course) => {
    const chapters = course.academy_chapters ?? []
    const chapterProgress = ((chapterProgressData ?? []) as UserChapterProgress[]).filter(
      (progress) => progress.course_id === course.id,
    )
    const completedChapters = chapters.filter(
      (chapter) => chapterProgressById.get(chapter.id)?.completed_at,
    ).length
    const totalChapters = chapters.length
    const progressPercent = totalChapters
      ? Math.round((completedChapters / totalChapters) * 100)
      : 0
    const progress = courseProgressById.get(course.id) ?? null
    const lastChapter =
      chapters.find((chapter) => chapter.id === progress?.last_chapter_id) ?? null
    const nextChapter =
      chapters.find((chapter) => !chapterProgressById.get(chapter.id)?.completed_at) ??
      chapters[0] ??
      null

    return {
      ...course,
      totalChapters,
      completedChapters,
      progressPercent,
      progress,
      chapterProgress,
      lastChapter,
      nextChapter,
    }
  })
}

export async function getPublishedCourseForUser(
  slug: string,
  userId: string,
): Promise<CourseWithProgress | null> {
  const courses = await getPublishedCoursesWithProgress(userId)
  return courses.find((course) => course.slug === slug) ?? null
}

export async function getUserExamSubmission(
  examId: string,
  userId: string,
): Promise<UserExamSubmission | null> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("user_exam_submissions")
    .select(
      "id, user_id, exam_id, status, score, passed, admin_notes, reviewed_at, submitted_at, created_at, updated_at, user_exam_answers(id, question_id, selected_option_index, text_answer, file_storage_path, file_name, created_at)",
    )
    .eq("exam_id", examId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) {
    throw new Error(`No se pudo cargar el resultado del examen: ${error.message}`)
  }

  return data as UserExamSubmission | null
}

export async function getMarketingPageConfig(slug: string): Promise<MarketingPageConfig | null> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("marketing_page_configs")
    .select("slug, preview_short_1_url, preview_short_2_url, preview_short_3_url, intro_video_url, spec_videos")
    .eq("slug", slug)
    .maybeSingle()

  if (error || !data) return null
  return data as MarketingPageConfig
}

export async function getUseCaseConfigs(): Promise<UseCaseConfig[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("use_case_configs")
    .select("id, title, video_url, sort_order")
    .order("sort_order")

  if (error || !data) return []
  return data as UseCaseConfig[]
}

export async function getSectorMediaConfigs(): Promise<SectorMediaConfig[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("sector_media_configs")
    .select("sector, slot_index, media_url")
    .order("sector")
    .order("slot_index")

  if (error || !data) return []
  return data as SectorMediaConfig[]
}

export async function getTeamMemberPhotos(): Promise<TeamMemberPhoto[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("team_member_photos")
    .select("slug, photo_url")
    .order("slug")

  if (error || !data) return []
  return data as TeamMemberPhoto[]
}

// ─── SEO agent helpers ───────────────────────────────────────────────────────

export async function getSeoAuditRuns(limit = 20): Promise<SeoAuditRun[]> {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("seo_audit_runs")
      .select("id, agent_name, started_at, finished_at, status, pages_scanned, issues_found, summary_md, raw_report")
      .order("started_at", { ascending: false })
      .limit(limit)

    if (error || !data) return []
    return data as SeoAuditRun[]
  } catch {
    return []
  }
}

export async function getPendingSeoSuggestions(limit = 100): Promise<SeoSuggestion[]> {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("seo_suggestions")
      .select("*")
      .eq("status", "pending")
      .order("severity", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit)

    if (error || !data) return []
    return data as SeoSuggestion[]
  } catch {
    return []
  }
}

export type SeoAgentState = {
  pending_count: number
  last_run_at: string | null
  last_run_status: string | null
  last_run_issues: number
  top_issues_by_category: Array<{ category: SeoSuggestionCategory; count: number }>
}

export async function getSeoAgentState(): Promise<SeoAgentState> {
  const empty: SeoAgentState = {
    pending_count: 0,
    last_run_at: null,
    last_run_status: null,
    last_run_issues: 0,
    top_issues_by_category: [],
  }

  try {
    const supabase = createAdminClient()

    // 1. Pending count
    const { count } = await supabase
      .from("seo_suggestions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending")

    // 2. Last run
    const { data: lastRunData } = await supabase
      .from("seo_audit_runs")
      .select("started_at, status, issues_found")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    // 3. Top issues by category (sobre pendientes)
    const { data: byCategory } = await supabase
      .from("seo_suggestions")
      .select("category")
      .eq("status", "pending")

    const counts = new Map<SeoSuggestionCategory, number>()
    for (const row of byCategory ?? []) {
      const cat = row.category as SeoSuggestionCategory
      counts.set(cat, (counts.get(cat) ?? 0) + 1)
    }
    const top = Array.from(counts.entries())
      .map(([category, c]) => ({ category, count: c }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    return {
      pending_count: count ?? 0,
      last_run_at: lastRunData?.started_at ?? null,
      last_run_status: lastRunData?.status ?? null,
      last_run_issues: lastRunData?.issues_found ?? 0,
      top_issues_by_category: top,
    }
  } catch {
    return empty
  }
}

export async function getAllMarketingPageConfigs(): Promise<MarketingPageConfig[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("marketing_page_configs")
    .select("slug, preview_short_1_url, preview_short_2_url, preview_short_3_url, intro_video_url, spec_videos")
    .order("slug")

  if (error || !data) return []
  return data as MarketingPageConfig[]
}

export async function getChapterComments(chapterId: string): Promise<ChapterComment[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("chapter_comments")
    .select("id, user_id, chapter_id, course_id, author_email, content, created_at")
    .eq("chapter_id", chapterId)
    .order("created_at", { ascending: true })

  if (error) throw new Error(`No se pudieron cargar los comentarios: ${error.message}`)
  return (data ?? []) as ChapterComment[]
}

export async function getRecentComments(limit = 50): Promise<(ChapterComment & { courseName: string; chapterName: string })[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("chapter_comments")
    .select("id, user_id, chapter_id, course_id, author_email, content, created_at, academy_chapters(name, academy_courses(name))")
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) throw new Error(`No se pudieron cargar los comentarios: ${error.message}`)

  return (data ?? []).map((row) => {
    const rawRow = row as unknown as { academy_chapters: { name: string; academy_courses: { name: string } | { name: string }[] } | null }
    const ch = rawRow.academy_chapters
    const coursesRaw = ch?.academy_courses
    const course = Array.isArray(coursesRaw) ? coursesRaw[0] : coursesRaw
    return {
      ...(row as unknown as ChapterComment),
      chapterName: ch?.name ?? "",
      courseName: course?.name ?? "",
    }
  })
}

export async function getUserConsultationsForChapter(
  chapterId: string,
  userId: string,
): Promise<CourseConsultation[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("course_consultations")
    .select("*")
    .eq("chapter_id", chapterId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true })

  if (error) throw new Error(`No se pudieron cargar las consultas: ${error.message}`)
  return (data ?? []) as CourseConsultation[]
}

export async function getPendingConsultations(): Promise<PendingConsultation[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("course_consultations")
    .select("*, academy_courses(name), academy_chapters(name)")
    .eq("status", "pending")
    .order("created_at", { ascending: true })

  if (error) throw new Error(`No se pudieron cargar las consultas: ${error.message}`)
  if (!data || data.length === 0) return []

  const userIds = [...new Set((data as { user_id: string }[]).map((c) => c.user_id))]
  const emailMap = new Map<string, string>()
  await Promise.all(
    userIds.map(async (uid) => {
      const { data: userData } = await supabase.auth.admin.getUserById(uid)
      emailMap.set(uid, userData.user?.email ?? uid)
    }),
  )

  return data.map((row) => ({
    ...(row as unknown as CourseConsultation),
    userEmail: emailMap.get(row.user_id as string) ?? (row.user_id as string),
    courseName: (row.academy_courses as { name: string } | null)?.name ?? "",
    chapterName: (row.academy_chapters as { name: string } | null)?.name ?? null,
  })) as PendingConsultation[]
}

export async function getPendingExamSubmissions(): Promise<PendingExamSubmission[]> {
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from("user_exam_submissions")
    .select(
      `id, user_id, exam_id, status, score, passed, admin_notes, reviewed_at, submitted_at, created_at, updated_at,
       user_exam_answers(id, question_id, selected_option_index, text_answer, file_storage_path, file_name, created_at),
       academy_exams(id, title, passing_score,
         academy_exam_questions(id, question_type, question_text, options, correct_option_index, sort_order),
         academy_chapters(id, name, academy_courses(id, name))
       )`,
    )
    .eq("status", "pending_review")
    .order("submitted_at", { ascending: true })

  if (error) {
    throw new Error(`No se pudieron cargar las revisiones pendientes: ${error.message}`)
  }

  if (!data || data.length === 0) return []

  // Fetch user emails in batch
  const userIds = [...new Set((data as { user_id: string }[]).map((s) => s.user_id))]
  const emailMap = new Map<string, string>()
  await Promise.all(
    userIds.map(async (uid) => {
      const { data: userData } = await supabase.auth.admin.getUserById(uid)
      emailMap.set(uid, userData.user?.email ?? uid)
    }),
  )

  // Sign file answer URLs
  const result = await Promise.all(
    (data as unknown[]).map(async (rawRow) => {
      const row = rawRow as {
        user_id: string
        user_exam_answers: UserExamAnswer[]
        academy_exams: {
          id: string
          title: string
          passing_score: number
          academy_exam_questions: AcademyExamQuestion[]
          academy_chapters: { id: string; name: string; academy_courses: { id: string; name: string }[] | { id: string; name: string } }
        }
      }

      const signedAnswers = await Promise.all(
        (row.user_exam_answers ?? []).map(async (answer) => {
          if (!answer.file_storage_path) return answer
          const { data: signed } = await supabase.storage
            .from(ACADEMY_EXAM_ANSWERS_BUCKET)
            .createSignedUrl(answer.file_storage_path, 60 * 60)
          return { ...answer, file_storage_path: signed?.signedUrl ?? answer.file_storage_path }
        }),
      )

      const examChapters = row.academy_exams.academy_chapters
      const chapter = Array.isArray(examChapters) ? examChapters[0] : examChapters
      const coursesRaw = chapter?.academy_courses
      const course = Array.isArray(coursesRaw) ? coursesRaw[0] : coursesRaw

      return {
        ...(row as unknown as UserExamSubmission),
        userEmail: emailMap.get(row.user_id) ?? row.user_id,
        user_exam_answers: signedAnswers,
        exam: {
          ...row.academy_exams,
          academy_exam_questions: [...(row.academy_exams.academy_exam_questions ?? [])].sort(
            (a, b) => a.sort_order - b.sort_order,
          ),
          chapterName: chapter?.name ?? "",
          courseName: course?.name ?? "",
        },
      } as unknown as PendingExamSubmission
    }),
  )

  return result
}

// ─── Teacher-scoped data functions ───────────────────────────────────────────

export async function getTeacher(userId: string): Promise<Teacher | null> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("teachers")
    .select("user_id, display_name, bio, avatar_url, is_active, created_at, updated_at")
    .eq("user_id", userId)
    .maybeSingle()

  if (error || !data) return null
  return data as Teacher
}

export async function getAllTeachers(): Promise<TeacherWithEmail[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("teachers")
    .select("user_id, display_name, bio, avatar_url, is_active, created_at, updated_at")
    .order("display_name")

  if (error || !data) return []

  const teachers = data as Teacher[]
  return Promise.all(
    teachers.map(async (teacher) => {
      const { data: userData } = await supabase.auth.admin.getUserById(teacher.user_id)
      return { ...teacher, email: userData.user?.email ?? teacher.user_id }
    }),
  )
}

export async function getTeacherCourses(teacherId: string): Promise<AcademyCourse[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("academy_courses")
    .select(courseSelect)
    .eq("teacher_id", teacherId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })

  if (error) throw new Error(`No se pudieron cargar los cursos: ${error.message}`)
  return ((data ?? []) as unknown as AcademyCourse[]).map(sortCourseRelations)
}

export async function getTeacherPendingExamSubmissions(teacherId: string): Promise<PendingExamSubmission[]> {
  const supabase = createAdminClient()

  // Resolve teacher's course IDs
  const { data: courses } = await supabase
    .from("academy_courses")
    .select("id")
    .eq("teacher_id", teacherId)

  const courseIds = (courses ?? []).map((c: { id: string }) => c.id)
  if (courseIds.length === 0) return []

  const { data: chapters } = await supabase
    .from("academy_chapters")
    .select("id")
    .in("course_id", courseIds)

  const chapterIds = (chapters ?? []).map((c: { id: string }) => c.id)
  if (chapterIds.length === 0) return []

  const { data: exams } = await supabase
    .from("academy_exams")
    .select("id")
    .in("chapter_id", chapterIds)

  const examIds = (exams ?? []).map((e: { id: string }) => e.id)
  if (examIds.length === 0) return []

  const { data, error } = await supabase
    .from("user_exam_submissions")
    .select(
      `id, user_id, exam_id, status, score, passed, admin_notes, reviewed_at, submitted_at, created_at, updated_at,
       user_exam_answers(id, question_id, selected_option_index, text_answer, file_storage_path, file_name, created_at),
       academy_exams(id, title, passing_score,
         academy_exam_questions(id, question_type, question_text, options, correct_option_index, sort_order),
         academy_chapters(id, name, academy_courses(id, name))
       )`,
    )
    .eq("status", "pending_review")
    .in("exam_id", examIds)
    .order("submitted_at", { ascending: true })

  if (error) throw new Error(`No se pudieron cargar las revisiones: ${error.message}`)
  if (!data || data.length === 0) return []

  const userIds = [...new Set((data as { user_id: string }[]).map((s) => s.user_id))]
  const emailMap = new Map<string, string>()
  await Promise.all(
    userIds.map(async (uid) => {
      const { data: userData } = await supabase.auth.admin.getUserById(uid)
      emailMap.set(uid, userData.user?.email ?? uid)
    }),
  )

  const ACADEMY_EXAM_ANSWERS_BUCKET = "academy-exam-answers"
  const result = await Promise.all(
    (data as unknown[]).map(async (rawRow) => {
      const row = rawRow as {
        user_id: string
        user_exam_answers: UserExamAnswer[]
        academy_exams: {
          id: string
          title: string
          passing_score: number
          academy_exam_questions: AcademyExamQuestion[]
          academy_chapters: { id: string; name: string; academy_courses: { id: string; name: string }[] | { id: string; name: string } }
        }
      }

      const signedAnswers = await Promise.all(
        (row.user_exam_answers ?? []).map(async (answer) => {
          if (!answer.file_storage_path) return answer
          const { data: signed } = await supabase.storage
            .from(ACADEMY_EXAM_ANSWERS_BUCKET)
            .createSignedUrl(answer.file_storage_path, 60 * 60)
          return { ...answer, file_storage_path: signed?.signedUrl ?? answer.file_storage_path }
        }),
      )

      const examChapters = row.academy_exams.academy_chapters
      const chapter = Array.isArray(examChapters) ? examChapters[0] : examChapters
      const coursesRaw = chapter?.academy_courses
      const course = Array.isArray(coursesRaw) ? coursesRaw[0] : coursesRaw

      return {
        ...(row as unknown as UserExamSubmission),
        userEmail: emailMap.get(row.user_id) ?? row.user_id,
        user_exam_answers: signedAnswers,
        exam: {
          ...row.academy_exams,
          academy_exam_questions: [...(row.academy_exams.academy_exam_questions ?? [])].sort(
            (a, b) => a.sort_order - b.sort_order,
          ),
          chapterName: chapter?.name ?? "",
          courseName: course?.name ?? "",
        },
      } as unknown as PendingExamSubmission
    }),
  )

  return result
}

export async function getTeacherPendingConsultations(teacherId: string): Promise<PendingConsultation[]> {
  const supabase = createAdminClient()

  const { data: courses } = await supabase
    .from("academy_courses")
    .select("id")
    .eq("teacher_id", teacherId)

  const courseIds = (courses ?? []).map((c: { id: string }) => c.id)
  if (courseIds.length === 0) return []

  const { data, error } = await supabase
    .from("course_consultations")
    .select("*, academy_courses(name), academy_chapters(name)")
    .eq("status", "pending")
    .in("course_id", courseIds)
    .order("created_at", { ascending: true })

  if (error) throw new Error(`No se pudieron cargar las consultas: ${error.message}`)
  if (!data || data.length === 0) return []

  const userIds = [...new Set((data as { user_id: string }[]).map((c) => c.user_id))]
  const emailMap = new Map<string, string>()
  await Promise.all(
    userIds.map(async (uid) => {
      const { data: userData } = await supabase.auth.admin.getUserById(uid)
      emailMap.set(uid, userData.user?.email ?? uid)
    }),
  )

  return data.map((row) => ({
    ...(row as unknown as CourseConsultation),
    userEmail: emailMap.get(row.user_id as string) ?? (row.user_id as string),
    courseName: (row.academy_courses as { name: string } | null)?.name ?? "",
    chapterName: (row.academy_chapters as { name: string } | null)?.name ?? null,
  })) as PendingConsultation[]
}

export async function getTeacherRecentComments(
  teacherId: string,
  limit = 30,
): Promise<(ChapterComment & { courseName: string; chapterName: string })[]> {
  const supabase = createAdminClient()

  const { data: courses } = await supabase
    .from("academy_courses")
    .select("id")
    .eq("teacher_id", teacherId)

  const courseIds = (courses ?? []).map((c: { id: string }) => c.id)
  if (courseIds.length === 0) return []

  const { data, error } = await supabase
    .from("chapter_comments")
    .select("id, user_id, chapter_id, course_id, author_email, content, created_at, academy_chapters(name, academy_courses(name))")
    .in("course_id", courseIds)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) throw new Error(`No se pudieron cargar los comentarios: ${error.message}`)

  return (data ?? []).map((row) => {
    const rawRow = row as unknown as { academy_chapters: { name: string; academy_courses: { name: string } | { name: string }[] } | null }
    const ch = rawRow.academy_chapters
    const coursesRaw = ch?.academy_courses
    const course = Array.isArray(coursesRaw) ? coursesRaw[0] : coursesRaw
    return {
      ...(row as unknown as ChapterComment),
      chapterName: ch?.name ?? "",
      courseName: course?.name ?? "",
    }
  })
}

export async function getContactRequests() {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("contact_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200)

  if (error) throw new Error(`No se pudieron cargar los mensajes de contacto: ${error.message}`)
  return data ?? []
}
