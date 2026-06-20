export type AcademyFile = {
  id: string
  chapter_id: string
  name: string
  file_url: string | null
  storage_path: string | null
  mime_type: string | null
  file_size: number | null
  sort_order: number
  created_at: string
}

export type ExamQuestionType = "multiple_choice" | "text" | "file"

export type AcademyExamQuestion = {
  id: string
  exam_id: string
  question_type: ExamQuestionType
  question_text: string
  description: string | null
  options: string[] | null
  correct_option_index: number | null
  is_required: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type AcademyExam = {
  id: string
  chapter_id: string
  title: string
  description: string | null
  passing_score: number
  is_published: boolean
  sort_order: number
  created_at: string
  updated_at: string
  academy_exam_questions?: AcademyExamQuestion[]
}

export type AcademyChapter = {
  id: string
  course_id: string
  name: string
  description: string | null
  video_storage_path: string | null
  content_html: string | null
  is_published: boolean
  sort_order: number
  created_at: string
  updated_at: string
  academy_chapter_files?: AcademyFile[]
  academy_exams?: AcademyExam[]
}

export type AcademyCourse = {
  id: string
  slug: string
  name: string
  description: string | null
  cover_image_url: string | null
  teacher_id: string | null
  teachers: Pick<Teacher, "user_id" | "display_name" | "bio" | "avatar_url"> | null
  is_published: boolean
  sort_order: number
  /** Precio en céntimos de euro. Null = no se vende suelto. */
  price_cents: number | null
  created_at: string
  updated_at: string
  academy_chapters?: AcademyChapter[]
}

export type UseCaseConfig = {
  id: string
  title: string | null
  video_url: string | null
  sort_order: number
}

export type SectorMediaConfig = {
  sector: "inmobiliarias" | "pymes" | "marketing"
  slot_index: 1 | 2 | 3
  media_url: string | null
}

export type TeamMemberPhoto = {
  slug: string
  photo_url: string | null
}

// ─── SEO agent infrastructure ────────────────────────────────────────────────

export type SeoAuditRunStatus = "running" | "done" | "failed"

export type SeoAuditRun = {
  id: string
  agent_name: string
  started_at: string
  finished_at: string | null
  status: SeoAuditRunStatus
  pages_scanned: number
  issues_found: number
  summary_md: string | null
  raw_report: unknown | null
}

export type SeoSuggestionCategory =
  | "meta"
  | "schema"
  | "content"
  | "technical"
  | "broken_link"
  | "internal_link"
  | "image_alt"
  | "accessibility"
  | "performance"

export type SeoSuggestionSeverity = "low" | "medium" | "high" | "critical"

export type SeoSuggestionStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "applied"
  | "informational"

export type SeoSuggestion = {
  id: string
  run_id: string | null
  page_path: string
  category: SeoSuggestionCategory
  severity: SeoSuggestionSeverity
  field: string | null
  current_value: string | null
  proposed_value: string | null
  rationale: string | null
  status: SeoSuggestionStatus
  applied_at: string | null
  rejected_reason: string | null
  created_at: string
}

export type SeoOverride = {
  page_path: string
  title: string | null
  description: string | null
  og_image_url: string | null
  canonical_url: string | null
  jsonld: Record<string, unknown> | null
  updated_at: string
  updated_by: string | null
}

export type Teacher = {
  user_id: string
  display_name: string
  bio: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type TeacherWithEmail = Teacher & { email: string }

export type MarketingPageConfig = {
  slug: string
  preview_short_1_url: string | null
  preview_short_2_url: string | null
  preview_short_3_url: string | null
  intro_video_url: string | null
  spec_videos: Record<string, string> | null
}

/** @deprecated use MarketingPageConfig */
export type CoursePreviewData = MarketingPageConfig

export type UserCourseProgress = {
  user_id: string
  course_id: string
  last_chapter_id: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export type UserChapterProgress = {
  user_id: string
  chapter_id: string
  course_id: string
  completed_at: string | null
  last_watched_at: string
  created_at: string
  updated_at: string
}

export type CourseWithProgress = AcademyCourse & {
  totalChapters: number
  completedChapters: number
  progressPercent: number
  progress: UserCourseProgress | null
  chapterProgress: UserChapterProgress[]
  lastChapter: AcademyChapter | null
  nextChapter: AcademyChapter | null
}

export type UserExamAnswer = {
  id: string
  submission_id: string
  question_id: string
  selected_option_index: number | null
  text_answer: string | null
  file_storage_path: string | null
  file_name: string | null
  created_at: string
}

export type ExamSubmissionStatus = "pending_review" | "graded"

export type UserExamSubmission = {
  id: string
  user_id: string
  exam_id: string
  status: ExamSubmissionStatus
  score: number | null
  passed: boolean | null
  admin_notes: string | null
  reviewed_at: string | null
  submitted_at: string
  created_at: string
  updated_at: string
  user_exam_answers?: UserExamAnswer[]
}

export type PendingExamSubmission = UserExamSubmission & {
  userEmail: string
  exam: AcademyExam & {
    chapterName: string
    courseName: string
  }
}

export type ChapterComment = {
  id: string
  user_id: string
  chapter_id: string
  course_id: string
  author_email: string
  content: string
  created_at: string
}

export type ConsultationStatus = "pending" | "answered"

export type CourseConsultation = {
  id: string
  user_id: string
  course_id: string
  chapter_id: string | null
  question: string
  status: ConsultationStatus
  answer: string | null
  answered_at: string | null
  created_at: string
  updated_at: string
}

export type PendingConsultation = CourseConsultation & {
  userEmail: string
  courseName: string
  chapterName: string | null
}

export type ContactRequest = {
  id: string
  name: string
  email: string
  company: string | null
  message: string
  status: "new" | "replied"
  admin_reply: string | null
  replied_at: string | null
  created_at: string
  updated_at: string
}
