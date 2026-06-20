import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  AlignLeft,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  GraduationCap,
  ListChecks,
  MessageCircle,
  MessageSquare,
  Paperclip,
  PlayCircle,
  RotateCcw,
  Trash2,
  Trophy,
  XCircle,
} from "lucide-react"

import { getChapterComments, getPublishedCourseForUser, getUserConsultationsForChapter, getUserExamSubmission } from "@/lib/academy-data"
import { createClient } from "@/lib/supabase/server"
import { VideoPlayer } from "@/components/academia/video-player"
import type { AcademyExam, ChapterComment, CourseConsultation, UserExamSubmission } from "@/lib/academy-types"
import { completeChapter, deleteOwnComment, markChapterWatched, postComment, retryExam, submitConsultation, submitExam } from "../../actions"

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ chapter?: string }>
}

function ChapterContent({ chapter }: { chapter: { video_storage_path: string | null; content_html: string | null; name: string } }) {
  if (chapter.content_html) {
    return (
      <iframe
        title={chapter.name}
        className="w-full"
        style={{ minHeight: "75dvh", border: "none", background: "#0a0a0f" }}
        srcDoc={chapter.content_html}
        sandbox="allow-scripts allow-same-origin allow-popups"
      />
    )
  }
  if (chapter.video_storage_path) {
    return <VideoPlayer src={chapter.video_storage_path} title={chapter.name} />
  }
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-3 text-muted-foreground">
      <PlayCircle className="size-12" />
      <p>Este capítulo todavía no tiene video.</p>
    </div>
  )
}

function ExamResultBadge({ passed, score }: { passed: boolean | null; score: number | null }) {
  if (passed === null || score === null) return null
  return passed ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-semibold text-emerald-200">
      <Trophy className="size-4" /> Aprobado — {score}%
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-400/15 px-3 py-1 text-sm font-semibold text-red-300">
      <XCircle className="size-4" /> Reprobado — {score}%
    </span>
  )
}

function ExamResults({ exam, submission }: { exam: AcademyExam; submission: UserExamSubmission }) {
  const questions = exam.academy_exam_questions ?? []
  const answers = submission.user_exam_answers ?? []

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <ExamResultBadge passed={submission.passed} score={submission.score} />
        <span className="text-sm text-muted-foreground">
          Puntaje mínimo: {exam.passing_score}%
        </span>
      </div>

      {submission.admin_notes && (
        <div className="rounded-2xl border border-sky-400/20 bg-sky-400/[0.07] p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-sky-300">Notas del instructor</p>
          <p className="text-sm leading-relaxed">{submission.admin_notes}</p>
        </div>
      )}

      <div className="space-y-3">
        {questions.map((q, idx) => {
          const answer = answers.find((a) => a.question_id === q.id)
          const isCorrect =
            q.question_type === "multiple_choice" &&
            answer?.selected_option_index === q.correct_option_index

          return (
            <div key={q.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-start gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold">{idx + 1}</span>
                <div>
                  <p className="font-medium">{q.question_text}</p>
                  {q.description && <p className="mt-0.5 text-sm text-muted-foreground">{q.description}</p>}
                </div>
                {q.question_type === "multiple_choice" && submission.status === "graded" && (
                  isCorrect
                    ? <CheckCircle2 className="ml-auto mt-0.5 size-5 shrink-0 text-emerald-400" />
                    : <XCircle className="ml-auto mt-0.5 size-5 shrink-0 text-red-400" />
                )}
              </div>

              {q.question_type === "multiple_choice" && (
                <div className="space-y-1.5">
                  {(q.options ?? []).map((opt, i) => {
                    const selected = answer?.selected_option_index === i
                    const correct = i === q.correct_option_index && submission.status === "graded"
                    return (
                      <div key={i} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${correct ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : selected ? "border border-red-400/20 bg-red-400/[0.08] text-red-300" : "border border-white/10 bg-white/[0.02] text-muted-foreground"}`}>
                        <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${correct ? "bg-emerald-400/20" : selected ? "bg-red-400/20" : "bg-white/10"}`}>{String.fromCharCode(65 + i)}</span>
                        {opt}
                        {selected && <span className="ml-auto text-xs font-semibold">Tu respuesta</span>}
                        {correct && !selected && <span className="ml-auto text-xs font-semibold text-emerald-300">Correcta</span>}
                      </div>
                    )
                  })}
                </div>
              )}

              {q.question_type === "text" && (
                <div className="rounded-xl border border-white/10 bg-background/40 p-3">
                  <p className="mb-1 text-xs text-muted-foreground">Tu respuesta</p>
                  <p className="text-sm">{answer?.text_answer || <em className="text-muted-foreground">Sin respuesta</em>}</p>
                </div>
              )}

              {q.question_type === "file" && (
                <div className="rounded-xl border border-white/10 bg-background/40 p-3">
                  <p className="mb-2 text-xs text-muted-foreground">Archivo enviado</p>
                  {answer?.file_storage_path ? (
                    <a href={answer.file_storage_path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-sky-400/20 bg-sky-400/[0.07] px-3 py-1.5 text-sm text-sky-200 transition hover:bg-sky-400/15">
                      <Paperclip className="size-4" />
                      {answer.file_name ?? "Ver archivo"}
                      <Download className="size-3.5 opacity-60" />
                    </a>
                  ) : (
                    <p className="text-sm text-muted-foreground">Sin archivo enviado</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {submission.status === "graded" && submission.passed === false && (
        <form action={retryExam}>
          <input type="hidden" name="examId" value={exam.id} />
          <button className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-5 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-400/20">
            <RotateCcw className="size-4" />
            Intentar de nuevo
          </button>
        </form>
      )}
    </div>
  )
}

function ExamQuestion({
  question,
  index,
}: {
  question: AcademyExam["academy_exam_questions"] extends (infer T)[] | undefined ? T : never
  index: number
}) {
  if (!question) return null

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold">{index + 1}</span>
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            {question.question_type === "multiple_choice" && <ListChecks className="size-3.5 text-cyan-300" />}
            {question.question_type === "text" && <AlignLeft className="size-3.5 text-emerald-300" />}
            {question.question_type === "file" && <Paperclip className="size-3.5 text-amber-300" />}
            {question.is_required && <span className="text-xs text-red-400">*requerida</span>}
          </div>
          <p className="font-medium">{question.question_text}</p>
          {question.description && <p className="mt-1 text-sm text-muted-foreground">{question.description}</p>}
        </div>
      </div>

      {question.question_type === "multiple_choice" && (
        <fieldset className="space-y-2">
          {(question.options ?? []).map((opt, i) => (
            <label key={i} className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm transition hover:border-primary/40 hover:bg-primary/5 has-[:checked]:border-primary/60 has-[:checked]:bg-primary/10">
              <input
                type="radio"
                name={`question_${question.id}`}
                value={i}
                required={question.is_required}
                className="size-4 accent-primary"
              />
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              {opt}
            </label>
          ))}
        </fieldset>
      )}

      {question.question_type === "text" && (
        <textarea
          name={`question_${question.id}`}
          required={question.is_required}
          rows={4}
          placeholder="Escribe tu respuesta aquí..."
          className="w-full rounded-xl border border-white/10 bg-background/70 px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60"
        />
      )}

      {question.question_type === "file" && (
        <div className="space-y-2">
          <input
            type="file"
            name={`question_${question.id}`}
            required={question.is_required}
            className="block w-full rounded-xl border border-white/10 bg-background/70 px-3 py-2 text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-primary/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary transition hover:border-primary/30"
          />
          <p className="text-xs text-muted-foreground">Adjunta el archivo solicitado</p>
        </div>
      )}
    </div>
  )
}

function authorDisplayName(email: string) {
  return email.split("@")[0]
}

function AuthorAvatar({ email }: { email: string }) {
  const letter = authorDisplayName(email)[0]?.toUpperCase() ?? "?"
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-400/20 text-xs font-bold text-indigo-200">
      {letter}
    </span>
  )
}

function CommentsSection({
  comments,
  courseId,
  chapterId,
  currentUserId,
}: {
  comments: ChapterComment[]
  courseId: string
  chapterId: string
  currentUserId: string
}) {
  return (
    <section className="rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-indigo-400/10 via-white/[0.02] to-transparent p-4 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <MessageSquare className="size-5 text-indigo-300" />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-indigo-300">Comunidad</p>
          <h2 className="text-2xl font-bold leading-tight">
            Comentarios
            {comments.length > 0 && (
              <span className="ml-2 text-base font-normal text-muted-foreground">({comments.length})</span>
            )}
          </h2>
        </div>
      </div>

      <div className="space-y-3 mb-5">
        {comments.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 py-8 text-center text-sm text-muted-foreground">
            Sé el primero en comentar este capítulo.
          </div>
        )}
        {comments.map((comment) => {
          const isOwn = comment.user_id === currentUserId
          return (
            <div key={comment.id} className={`flex gap-3 rounded-2xl border p-3.5 ${isOwn ? "border-indigo-400/20 bg-indigo-400/[0.06]" : "border-white/10 bg-white/[0.03]"}`}>
              <AuthorAvatar email={comment.author_email} />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-baseline gap-2">
                  <span className="text-sm font-semibold">{authorDisplayName(comment.author_email)}</span>
                  {isOwn && (
                    <span className="rounded-full bg-indigo-400/15 px-1.5 py-px text-xs font-semibold text-indigo-300">tú</span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(comment.created_at))}
                  </span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{comment.content}</p>
              </div>
              {isOwn && (
                <form action={deleteOwnComment} className="shrink-0">
                  <input type="hidden" name="commentId" value={comment.id} />
                  <button
                    type="submit"
                    title="Eliminar comentario"
                    className="rounded-lg p-1.5 text-muted-foreground/50 transition hover:bg-red-400/15 hover:text-red-300"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </form>
              )}
            </div>
          )
        })}
      </div>

      <form action={postComment} className="space-y-2">
        <input type="hidden" name="chapterId" value={chapterId} />
        <input type="hidden" name="courseId" value={courseId} />
        <textarea
          name="content"
          required
          rows={3}
          placeholder="Escribe un comentario sobre este capítulo..."
          className="w-full rounded-xl border border-white/10 bg-background/70 px-3 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-indigo-400/60"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500/80 to-indigo-600/80 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-105 hover:shadow-indigo-500/40"
        >
          <MessageSquare className="size-4" />
          Publicar comentario
        </button>
      </form>
    </section>
  )
}

function ConsultationStatusBadge({ status }: { status: CourseConsultation["status"] }) {
  if (status === "answered") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
        <CheckCircle2 className="size-3" /> Respondido
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
      <Clock className="size-3" /> Esperando respuesta
    </span>
  )
}

function ConsultationsSection({
  consultations,
  courseId,
  chapterId,
}: {
  consultations: CourseConsultation[]
  courseId: string
  chapterId: string
}) {
  return (
    <section className="rounded-3xl border border-sky-400/20 bg-gradient-to-br from-sky-400/10 via-white/[0.02] to-transparent p-4 sm:p-6">
      <div className="mb-5">
        <div className="mb-1 flex items-center gap-2">
          <MessageCircle className="size-5 text-sky-300" />
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-sky-300">Consultas</p>
        </div>
        <h2 className="text-2xl font-bold">Pregúntale al profesor</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Envía tu duda sobre este capítulo. El equipo te responderá a la brevedad.
        </p>
      </div>

      {consultations.length > 0 && (
        <div className="mb-5 space-y-3">
          {consultations.map((c) => (
            <div key={c.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-sky-200">
                    <MessageCircle className="size-3.5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium leading-snug">{c.question}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(c.created_at))}
                    </p>
                  </div>
                </div>
                <ConsultationStatusBadge status={c.status} />
              </div>

              {c.status === "answered" && c.answer && (
                <div className="ml-9 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] p-3">
                  <p className="mb-1 text-xs font-semibold text-emerald-300">Profesor</p>
                  <p className="text-sm leading-relaxed">{c.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <form action={submitConsultation} className="space-y-3">
        <input type="hidden" name="courseId" value={courseId} />
        <input type="hidden" name="chapterId" value={chapterId} />
        <textarea
          name="question"
          required
          rows={3}
          placeholder="Escribe tu pregunta sobre este capítulo..."
          className="w-full rounded-xl border border-white/10 bg-background/70 px-3 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-sky-400/60"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500/80 to-sky-600/80 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:scale-105 hover:shadow-sky-500/40"
        >
          <MessageCircle className="size-4" />
          Enviar consulta
        </button>
      </form>
    </section>
  )
}

export default async function CoursePlayerPage({ params, searchParams }: PageProps) {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login?next=/dashboard")
  }

  const { slug } = await params
  const { chapter: chapterIdFromUrl } = await searchParams
  const course = await getPublishedCourseForUser(slug, user.id)

  if (!course) notFound()

  const chapters = course.academy_chapters ?? []
  const currentChapter =
    chapters.find((chapter) => chapter.id === chapterIdFromUrl) ??
    course.nextChapter ??
    chapters[0] ??
    null
  const completedChapterIds = new Set(
    course.chapterProgress
      .filter((progress) => progress.completed_at)
      .map((progress) => progress.chapter_id),
  )

  const currentExam = (currentChapter?.academy_exams ?? [])[0] ?? null
  const [examSubmission, consultations, comments] = (await Promise.all([
    currentExam ? getUserExamSubmission(currentExam.id, user.id) : Promise.resolve(null),
    currentChapter ? getUserConsultationsForChapter(currentChapter.id, user.id) : Promise.resolve([]),
    currentChapter ? getChapterComments(currentChapter.id) : Promise.resolve([]),
  ])) as [UserExamSubmission | null, CourseConsultation[], ChapterComment[]]

  const hasFileQuestion = (currentExam?.academy_exam_questions ?? []).some(
    (q) => q.question_type === "file",
  )

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground">
          <ArrowLeft className="size-4" /> Volver al dashboard
        </Link>

        <header className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_260px] lg:items-end">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.35em] text-primary">Curso</p>
              <h1 className="text-3xl font-bold sm:text-5xl">{course.name}</h1>
              <p className="mt-3 max-w-3xl text-muted-foreground">{course.description || "Curso de Pirinai Academy."}</p>
              {course.teachers && (
                <div className="mt-4 flex items-center gap-3">
                  {course.teachers.avatar_url ? (
                    <img src={course.teachers.avatar_url} alt={course.teachers.display_name} className="size-10 rounded-full object-cover border border-white/10" />
                  ) : (
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-violet-400/20 text-sm font-bold text-violet-200">
                      {course.teachers.display_name[0]?.toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                      <GraduationCap className="size-3.5" /> Profesor
                    </p>
                    <p className="text-sm font-medium">{course.teachers.display_name}</p>
                    {course.teachers.bio && (
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{course.teachers.bio}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-white/10 bg-background/60 p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progreso</span>
                <strong>{course.progressPercent}%</strong>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${course.progressPercent}%` }} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{course.completedChapters}/{course.totalChapters} capítulos completados</p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-5">
            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
              {currentChapter ? (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Ahora</p>
                    <h2 className="mt-2 text-2xl font-bold">{currentChapter.name}</h2>
                    <p className="mt-2 text-muted-foreground">{currentChapter.description || "Sin descripción."}</p>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                    <ChapterContent chapter={currentChapter} />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <form action={markChapterWatched}>
                      <input type="hidden" name="chapterId" value={currentChapter.id} />
                      <button className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold transition hover:bg-white/10">
                        Guardar como visto
                      </button>
                    </form>
                    <form action={completeChapter}>
                      <input type="hidden" name="chapterId" value={currentChapter.id} />
                      <button className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-foreground transition hover:scale-105">
                        <CheckCircle2 className="size-4" />
                        {completedChapterIds.has(currentChapter.id) ? "Completado" : "Completar capítulo"}
                      </button>
                    </form>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-background/50 p-4">
                    <h3 className="mb-3 flex items-center gap-2 font-semibold">
                      <FileText className="size-4 text-primary" /> Recursos del capítulo
                    </h3>
                    <div className="space-y-2">
                      {(currentChapter.academy_chapter_files ?? []).map((file) => (
                        <a key={file.id} href={file.file_url ?? "#"} target="_blank" rel="noreferrer" className={`flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm transition hover:bg-white/[0.07] ${file.file_url ? "" : "pointer-events-none opacity-60"}`}>
                          <span>{file.name}</span>
                          <Download className="size-4 text-primary" />
                        </a>
                      ))}
                      {(currentChapter.academy_chapter_files ?? []).length === 0 ? <p className="text-sm text-muted-foreground">No hay recursos adjuntos para este capítulo.</p> : null}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                  Este curso todavía no tiene capítulos publicados.
                </div>
              )}
            </section>

            {/* Comments section */}
            {currentChapter && (
              <CommentsSection
                comments={comments}
                courseId={course.id}
                chapterId={currentChapter.id}
                currentUserId={user.id}
              />
            )}

            {/* Consultations section */}
            {currentChapter && (
              <ConsultationsSection
                consultations={consultations}
                courseId={course.id}
                chapterId={currentChapter.id}
              />
            )}

            {/* Exam section */}
            {currentExam && (
              <section className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-400/10 via-white/[0.02] to-transparent p-4 sm:p-6">
                <div className="mb-5">
                  <div className="mb-1 flex items-center gap-2">
                    <GraduationCap className="size-5 text-violet-300" />
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-300">Examen</p>
                  </div>
                  <h2 className="text-2xl font-bold">{currentExam.title}</h2>
                  {currentExam.description && (
                    <p className="mt-2 text-muted-foreground">{currentExam.description}</p>
                  )}
                  <p className="mt-2 text-sm text-muted-foreground">
                    Puntaje mínimo para aprobar: <strong className="text-violet-300">{currentExam.passing_score}%</strong>
                    {" · "}{(currentExam.academy_exam_questions ?? []).length} pregunta{(currentExam.academy_exam_questions ?? []).length !== 1 ? "s" : ""}
                  </p>
                </div>

                {(currentExam.academy_exam_questions ?? []).length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-muted-foreground">
                    Este examen todavía no tiene preguntas.
                  </div>
                ) : examSubmission?.status === "pending_review" ? (
                  <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.08] p-6 text-center">
                    <Clock className="mx-auto mb-3 size-10 text-amber-300" />
                    <h3 className="font-semibold text-amber-200">Examen en revisión</h3>
                    <p className="mt-2 text-sm text-amber-200/70">
                      Tu examen fue recibido y está siendo revisado por el instructor. Te notificaremos cuando esté calificado.
                    </p>
                  </div>
                ) : examSubmission?.status === "graded" ? (
                  <ExamResults exam={currentExam} submission={examSubmission} />
                ) : (
                  <form
                    action={submitExam}
                    encType={hasFileQuestion ? "multipart/form-data" : undefined}
                    className="space-y-4"
                  >
                    <input type="hidden" name="examId" value={currentExam.id} />

                    {(currentExam.academy_exam_questions ?? []).map((question, index) => (
                      <ExamQuestion key={question.id} question={question} index={index} />
                    ))}

                    {(currentExam.academy_exam_questions ?? []).some(
                      (q) => q.question_type === "text" || q.question_type === "file",
                    ) && (
                      <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 text-sm text-amber-200/80">
                        Este examen incluye preguntas de texto o archivo. Será revisado manualmente por el instructor antes de mostrar tu resultado.
                      </div>
                    )}

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500/80 to-violet-600/80 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:scale-105 hover:shadow-violet-500/40"
                    >
                      <GraduationCap className="size-4" />
                      Enviar examen
                    </button>
                  </form>
                )}
              </section>
            )}
          </div>

          <aside className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
            <h2 className="mb-4 text-xl font-bold">Capítulos</h2>
            <div className="space-y-2">
              {chapters.map((chapter, index) => {
                const active = currentChapter?.id === chapter.id
                const completed = completedChapterIds.has(chapter.id)
                const hasExam = (chapter.academy_exams ?? []).length > 0
                return (
                  <Link key={chapter.id} href={`/dashboard/cursos/${course.slug}?chapter=${chapter.id}`} className={`block w-full rounded-2xl border px-4 py-3 text-left transition ${active ? "border-primary/50 bg-primary/10" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"}`}>
                    <div className="flex items-start gap-3">
                      <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${completed ? "bg-emerald-400/20 text-emerald-200" : "bg-white/10"}`}>
                        {completed ? <CheckCircle2 className="size-4" /> : index + 1}
                      </span>
                      <div>
                        <p className="font-semibold">{chapter.name}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{chapter.description || "Abrir capítulo"}</p>
                        {hasExam && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-violet-400/15 px-2 py-0.5 text-xs font-semibold text-violet-300">
                            <GraduationCap className="size-3" /> Examen
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
