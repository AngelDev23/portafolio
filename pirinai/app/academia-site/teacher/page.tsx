import Link from "next/link"
import {
  AlignLeft,
  BookOpen,
  Check,
  ClipboardList,
  FileText,
  GraduationCap,
  ListChecks,
  MessageCircle,
  MessageSquare,
  Paperclip,
  Plus,
  Trash2,
  Video,
} from "lucide-react"

import { CoverImageInput } from "@/components/academia/cover-image-input"
import { CustomSelect } from "@/components/academia/custom-select"
import { FileInput } from "@/components/academia/file-input"
import { NeuralBackground } from "@/components/academia/neural-background"
import { NumberInput } from "@/components/academia/number-input"
import { SignOutButton } from "@/components/academia/sign-out-button"
import { requireAcademyTeacher } from "@/lib/academy-admin"
import { getTeacher, getTeacherCourses, getTeacherPendingConsultations, getTeacherPendingExamSubmissions, getTeacherRecentComments } from "@/lib/academy-data"
import { getAcademyMarketingHref } from "@/lib/academy-url"
import type { AcademyCourse, AcademyExam, ChapterComment, PendingConsultation, PendingExamSubmission } from "@/lib/academy-types"
import {
  addMyChapterFile,
  answerMyConsultation,
  createMyChapter,
  createMyCourse,
  createMyExam,
  createMyExamQuestion,
  deleteMyChapter,
  deleteMyChapterFile,
  deleteMyChapterVideo,
  deleteMyComment,
  deleteMyConsultation,
  deleteMyExam,
  deleteMyExamQuestion,
  deleteMyCourse,
  gradeMyExamSubmission,
  updateMyChapter,
  updateMyCourse,
  updateMyExam,
  updateMyExamQuestion,
  updateMyProfile,
} from "./actions"

// ─── Style constants ──────────────────────────────────────────────────────────

function inputClassName(extra = "") {
  return `min-h-11 rounded-xl border border-white/10 bg-background/70 px-3 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60 ${extra}`
}

function textareaClassName(extra = "") {
  return `rounded-xl border border-white/10 bg-background/70 px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60 ${extra}`
}

const panelCardClassName =
  "overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-400/15 via-white/[0.04] to-accent/10 shadow-2xl shadow-violet-400/10 backdrop-blur-xl"

const sectionCardClassName =
  "rounded-3xl border border-white/10 bg-white/[0.03]"

const elevatedCardClassName =
  "rounded-2xl border border-white/10 bg-background/60"

const primaryButtonClassName =
  "cursor-pointer rounded-full border border-violet-400/40 bg-violet-400/15 px-4 py-2 text-sm font-semibold text-violet-200 backdrop-blur-sm transition-all hover:bg-violet-400/25 hover:border-violet-400/60"

function formatDate(value: string | null | undefined) {
  if (!value) return "—"
  return new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
}

// ─── Shared UI helpers ────────────────────────────────────────────────────────

function CustomCheckbox({
  name,
  defaultChecked,
  children,
}: {
  name: string
  defaultChecked?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="group inline-flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md border border-cyan-300/35 bg-background/70 text-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_0_18px_rgba(103,232,249,0.08)] transition group-hover:border-cyan-300/70 peer-checked:border-cyan-300 peer-checked:bg-cyan-300 peer-checked:text-background peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-300/50">
        <Check className="size-3.5 transition" />
      </span>
      <span className="select-none text-sm text-muted-foreground transition peer-checked:text-cyan-100">{children}</span>
    </label>
  )
}

function QuestionTypeIcon({ type }: { type: string }) {
  if (type === "multiple_choice") return <ListChecks className="size-3.5 shrink-0 text-cyan-300" />
  if (type === "text") return <AlignLeft className="size-3.5 shrink-0 text-emerald-300" />
  return <Paperclip className="size-3.5 shrink-0 text-amber-300" />
}

function QuestionTypeBadge({ type }: { type: string }) {
  if (type === "multiple_choice")
    return <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-xs font-semibold text-cyan-300">Selección múltiple</span>
  if (type === "text")
    return <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">Texto libre</span>
  return <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300">Adjuntar archivo</span>
}

// ─── Exam management ──────────────────────────────────────────────────────────

function ExamSection({ exam }: { exam: AcademyExam }) {
  const questions = exam.academy_exam_questions ?? []

  return (
    <div className="space-y-3">
      <form action={updateMyExam} className="grid gap-2">
        <input type="hidden" name="examId" value={exam.id} />
        <div className="grid gap-2 sm:grid-cols-[1fr_120px]">
          <input name="title" defaultValue={exam.title} placeholder="Título del examen" className={inputClassName("w-full")} required />
          <div className="space-y-1 text-xs">
            <span className="text-muted-foreground">% mínimo aprobado</span>
            <NumberInput name="passingScore" defaultValue={exam.passing_score} placeholder="70" />
          </div>
        </div>
        <textarea name="description" defaultValue={exam.description ?? ""} rows={2} placeholder="Descripción opcional" className={textareaClassName("w-full")} />
        <div className="flex flex-wrap items-center gap-2">
          <CustomCheckbox name="isPublished" defaultChecked={exam.is_published}>Publicado</CustomCheckbox>
          <button className={primaryButtonClassName}>Guardar examen</button>
        </div>
      </form>

      {questions.length > 0 && (
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <ClipboardList className="size-3.5" /> Preguntas ({questions.length})
          </p>
          {questions.map((q, idx) => (
            <div key={q.id} className="rounded-xl border border-white/10 bg-background/50 p-3 space-y-2">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold">{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <QuestionTypeBadge type={q.question_type} />
                    {q.is_required && <span className="text-xs text-red-300">Requerida</span>}
                  </div>
                  <p className="text-sm font-medium">{q.question_text}</p>
                  {q.description && <p className="mt-0.5 text-xs text-muted-foreground">{q.description}</p>}
                  {q.question_type === "multiple_choice" && q.options && (
                    <ul className="mt-2 space-y-1">
                      {q.options.map((opt, i) => (
                        <li key={i} className={`flex items-center gap-2 rounded-lg px-2 py-1 text-xs ${i === q.correct_option_index ? "bg-emerald-400/10 text-emerald-200" : "text-muted-foreground"}`}>
                          {i === q.correct_option_index ? <Check className="size-3" /> : <span className="size-3" />}
                          {opt}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <form action={updateMyExamQuestion} className="grid gap-2 border-t border-white/10 pt-2">
                <input type="hidden" name="questionId" value={q.id} />
                <div className="grid gap-2 sm:grid-cols-[1fr_100px_80px]">
                  <input name="questionText" defaultValue={q.question_text} placeholder="Enunciado" className={inputClassName("w-full")} required />
                  <div className="space-y-1 text-xs">
                    <span className="text-muted-foreground">Tipo</span>
                    <CustomSelect name="questionType" defaultValue={q.question_type} options={[
                      { value: "multiple_choice", label: "Selección múltiple" },
                      { value: "text", label: "Texto libre" },
                      { value: "file", label: "Archivo" },
                    ]} />
                  </div>
                  <div className="space-y-1 text-xs">
                    <span className="text-muted-foreground">Orden</span>
                    <NumberInput name="sortOrder" defaultValue={q.sort_order} />
                  </div>
                </div>
                <textarea name="description" defaultValue={q.description ?? ""} rows={1} placeholder="Descripción / pista (opcional)" className={textareaClassName("w-full")} />
                <div className="space-y-1 text-xs">
                  <span className="text-muted-foreground">Opciones (una por línea)</span>
                  <textarea name="options" defaultValue={(q.options ?? []).join("\n")} rows={3} placeholder={"Opción A\nOpción B\nOpción C"} className={textareaClassName("w-full font-mono")} />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    Respuesta correcta (N°)
                    <NumberInput name="correctOptionIndex" defaultValue={q.correct_option_index !== null ? q.correct_option_index + 1 : 1} min={1} className="w-20" />
                  </label>
                  <CustomCheckbox name="isRequired" defaultChecked={q.is_required}>Requerida</CustomCheckbox>
                  <button className={primaryButtonClassName}>Guardar pregunta</button>
                </div>
              </form>

              <form action={deleteMyExamQuestion}>
                <input type="hidden" name="questionId" value={q.id} />
                <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 hover:bg-red-400/20">Eliminar pregunta</button>
              </form>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.05] p-3">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-violet-300">
          <Plus className="size-3.5" /> Agregar pregunta
        </p>
        <form action={createMyExamQuestion} className="grid gap-2">
          <input type="hidden" name="examId" value={exam.id} />
          <div className="grid gap-2 sm:grid-cols-[1fr_130px_80px]">
            <input name="questionText" placeholder="Enunciado de la pregunta" className={inputClassName("w-full")} required />
            <div className="space-y-1 text-xs">
              <span className="text-muted-foreground">Tipo</span>
              <CustomSelect name="questionType" defaultValue="multiple_choice" options={[
                { value: "multiple_choice", label: "Selección múltiple" },
                { value: "text", label: "Texto libre" },
                { value: "file", label: "Archivo" },
              ]} />
            </div>
            <div className="space-y-1 text-xs">
              <span className="text-muted-foreground">Orden</span>
              <NumberInput name="sortOrder" defaultValue={questions.length} />
            </div>
          </div>
          <textarea name="description" rows={1} placeholder="Descripción / pista (opcional)" className={textareaClassName("w-full")} />
          <div className="space-y-1 text-xs">
            <span className="text-muted-foreground">Opciones (una por línea)</span>
            <textarea name="options" rows={3} placeholder={"Opción A\nOpción B\nOpción C\nOpción D"} className={textareaClassName("w-full font-mono")} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              Respuesta correcta (N°)
              <NumberInput name="correctOptionIndex" defaultValue={1} min={1} className="w-20" />
            </label>
            <CustomCheckbox name="isRequired" defaultChecked>Requerida</CustomCheckbox>
            <button className={primaryButtonClassName}>Agregar pregunta</button>
          </div>
        </form>
      </div>

      <form action={deleteMyExam}>
        <input type="hidden" name="examId" value={exam.id} />
        <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 hover:bg-red-400/20">Eliminar examen completo</button>
      </form>
    </div>
  )
}

// ─── Course card ──────────────────────────────────────────────────────────────

function CourseTeacherCard({ course }: { course: AcademyCourse }) {
  const chapters = course.academy_chapters ?? []
  const totalFiles = chapters.reduce((t, ch) => t + (ch.academy_chapter_files?.length ?? 0), 0)
  const totalExams = chapters.filter((ch) => (ch.academy_exams?.length ?? 0) > 0).length

  return (
    <article className={`${panelCardClassName} p-5`}>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-300">Curso</p>
              <h2 className="mt-1 text-2xl font-bold">{course.name}</h2>
              <p className="mt-1 font-mono text-xs text-muted-foreground">/cursos/{course.slug}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${course.is_published ? "bg-emerald-400/15 text-emerald-200" : "bg-zinc-400/15 text-zinc-200"}`}>
              {course.is_published ? "Publicado" : "Borrador"}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">
            {course.description || "Sin descripción todavía."}
          </p>

          <div className="grid grid-cols-4 gap-3 text-sm">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-muted-foreground">Capítulos</p>
              <p className="mt-1 text-xl font-bold">{chapters.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-muted-foreground">Archivos</p>
              <p className="mt-1 text-xl font-bold">{totalFiles}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-muted-foreground">Exámenes</p>
              <p className="mt-1 text-xl font-bold">{totalExams}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-muted-foreground">Orden</p>
              <p className="mt-1 text-xl font-bold">{course.sort_order}</p>
            </div>
          </div>

          <form action={updateMyCourse} className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <input type="hidden" name="courseId" value={course.id} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">Nombre</span>
                <input name="name" defaultValue={course.name} className={inputClassName("w-full")} required />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">Slug</span>
                <input name="slug" defaultValue={course.slug} className={inputClassName("w-full")} required />
              </label>
            </div>
            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">Descripción</span>
              <textarea name="description" defaultValue={course.description ?? ""} rows={3} className={textareaClassName("w-full")} />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">Portada</span>
              <CoverImageInput currentUrl={course.cover_image_url} />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <CustomCheckbox name="isPublished" defaultChecked={course.is_published}>Publicado</CustomCheckbox>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Orden
                <NumberInput name="sortOrder" defaultValue={course.sort_order} className="w-24" />
              </label>
              <button className={primaryButtonClassName}>Guardar curso</button>
            </div>
          </form>

          <form action={deleteMyCourse}>
            <input type="hidden" name="courseId" value={course.id} />
            <button className="inline-flex items-center gap-2 cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20 hover:border-red-400/50">
              <Trash2 className="size-4" />
              Eliminar curso completo
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.07] p-4">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-amber-300">
              <Plus className="size-4" /> Crear capítulo
            </h3>
            <form action={createMyChapter} className="grid gap-3">
              <input type="hidden" name="courseId" value={course.id} />
              <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
                <input name="name" placeholder="Nombre del capítulo" className={inputClassName("w-full")} required />
                <NumberInput name="sortOrder" placeholder="Orden" />
              </div>
              <div className="space-y-1 text-sm">
                <span className="flex items-center gap-2 text-muted-foreground"><Video className="size-3.5" /> Video del capítulo</span>
                <FileInput name="videoFile" accept="video/*,.mp4,.webm,.mov,.avi,.mkv,.ogg" colorScheme="amber" />
              </div>
              <textarea name="description" placeholder="Descripción del capítulo" rows={2} className={textareaClassName("w-full")} />
              <CustomCheckbox name="isPublished" defaultChecked>Publicado</CustomCheckbox>
              <button className={`w-fit ${primaryButtonClassName}`}>Añadir capítulo</button>
            </form>
          </div>

          <div className="space-y-3">
            {chapters.map((chapter) => {
              const exam = chapter.academy_exams?.[0] ?? null
              return (
                <section key={chapter.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <form action={updateMyChapter} className="grid gap-3">
                    <input type="hidden" name="chapterId" value={chapter.id} />
                    <div className="grid gap-3 md:grid-cols-[1fr_110px]">
                      <label className="space-y-1 text-sm">
                        <span className="text-muted-foreground">Capítulo</span>
                        <input name="name" defaultValue={chapter.name} className={inputClassName("w-full")} required />
                      </label>
                      <label className="space-y-1 text-sm">
                        <span className="text-muted-foreground">Orden</span>
                        <NumberInput name="sortOrder" defaultValue={chapter.sort_order} />
                      </label>
                    </div>
                    <div className="space-y-1 text-sm">
                      <span className="flex items-center gap-2 text-muted-foreground"><Video className="size-3.5" /> Video del capítulo</span>
                      {chapter.video_storage_path ? (
                        <div className="flex items-center gap-2 rounded-xl border border-sky-400/20 bg-sky-400/[0.07] px-3 py-2">
                          <Video className="size-4 shrink-0 text-sky-300" />
                          <span className="min-w-0 flex-1 truncate font-mono text-xs text-sky-200">{chapter.video_storage_path.split("/").at(-1)}</span>
                          <form action={deleteMyChapterVideo}>
                            <input type="hidden" name="chapterId" value={chapter.id} />
                            <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-2 py-0.5 text-xs font-semibold text-red-300 hover:bg-red-400/20">Quitar</button>
                          </form>
                        </div>
                      ) : null}
                      <FileInput name="videoFile" accept="video/*,.mp4,.webm,.mov,.avi,.mkv,.ogg" colorScheme="sky" />
                    </div>
                    <label className="space-y-1 text-sm">
                      <span className="text-muted-foreground">Descripción</span>
                      <textarea name="description" defaultValue={chapter.description ?? ""} rows={2} className={textareaClassName("w-full")} />
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <CustomCheckbox name="isPublished" defaultChecked={chapter.is_published}>Publicado</CustomCheckbox>
                      <button className={primaryButtonClassName}>Guardar capítulo</button>
                    </div>
                  </form>

                  <div className="mt-4 rounded-xl border border-white/10 bg-background/40 p-3">
                    <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                      <FileText className="size-4 text-primary" /> Archivos adjuntos
                    </p>
                    <div className="space-y-2">
                      {(chapter.academy_chapter_files ?? []).map((file) => (
                        <div key={file.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2 text-sm">
                          <div>
                            <p className="font-medium">{file.name}</p>
                            <p className="break-all text-xs text-muted-foreground">{file.file_url ?? file.storage_path}</p>
                          </div>
                          <form action={deleteMyChapterFile}>
                            <input type="hidden" name="fileId" value={file.id} />
                            <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 hover:bg-red-400/20">Eliminar</button>
                          </form>
                        </div>
                      ))}
                      {(chapter.academy_chapter_files ?? []).length === 0 && (
                        <p className="text-sm text-muted-foreground">Sin archivos adjuntos.</p>
                      )}
                    </div>
                    <form action={addMyChapterFile} className="mt-3 grid gap-2">
                      <input type="hidden" name="chapterId" value={chapter.id} />
                      <div className="grid gap-2 sm:grid-cols-[1fr_100px]">
                        <input name="name" placeholder="Nombre del recurso" className={inputClassName("w-full")} required />
                        <NumberInput name="sortOrder" placeholder="Orden" />
                      </div>
                      <input name="fileUrl" placeholder="URL externa opcional" className={inputClassName("w-full")} />
                      <FileInput name="file" colorScheme="sky" />
                      <button className={primaryButtonClassName}>Adjuntar recurso</button>
                    </form>
                  </div>

                  <div className="mt-4 rounded-xl border border-violet-400/20 bg-violet-400/[0.05] p-3">
                    <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-300">
                      <GraduationCap className="size-4" /> Examen del capítulo
                    </p>
                    {exam ? (
                      <ExamSection exam={exam} />
                    ) : (
                      <form action={createMyExam} className="grid gap-2">
                        <input type="hidden" name="chapterId" value={chapter.id} />
                        <div className="grid gap-2 sm:grid-cols-[1fr_140px]">
                          <input name="title" placeholder="Título del examen" className={inputClassName("w-full")} required />
                          <div className="space-y-1 text-xs">
                            <span className="text-muted-foreground">% mínimo aprobado</span>
                            <NumberInput name="passingScore" defaultValue={70} placeholder="70" />
                          </div>
                        </div>
                        <textarea name="description" rows={2} placeholder="Descripción del examen (opcional)" className={textareaClassName("w-full")} />
                        <div className="flex flex-wrap items-center gap-2">
                          <CustomCheckbox name="isPublished">Publicar ahora</CustomCheckbox>
                          <button className={primaryButtonClassName}>Crear examen</button>
                        </div>
                      </form>
                    )}
                  </div>

                  <form action={deleteMyChapter} className="mt-3">
                    <input type="hidden" name="chapterId" value={chapter.id} />
                    <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-400/20">Eliminar capítulo</button>
                  </form>
                </section>
              )
            })}
          </div>
        </div>
      </div>
    </article>
  )
}

// ─── Pending consultation card ────────────────────────────────────────────────

function PendingConsultationCard({ consultation }: { consultation: PendingConsultation }) {
  return (
    <article className={`${elevatedCardClassName} p-4 space-y-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{consultation.courseName}</p>
          {consultation.chapterName && (
            <p className="text-sm text-muted-foreground">{consultation.chapterName}</p>
          )}
          <p className="mt-1 font-mono text-xs text-muted-foreground">{consultation.userEmail}</p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>Recibida</p>
          <p>{formatDate(consultation.created_at)}</p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Pregunta del alumno</p>
        <p className="text-sm leading-relaxed">{consultation.question}</p>
      </div>

      <form action={answerMyConsultation} className="grid gap-3 rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-3">
        <input type="hidden" name="consultationId" value={consultation.id} />
        <p className="text-sm font-semibold text-violet-300">Responder</p>
        <textarea name="answer" required rows={3} placeholder="Escribe la respuesta para el alumno..." className={textareaClassName("w-full")} />
        <button className={`w-fit ${primaryButtonClassName}`}>Enviar respuesta</button>
      </form>

      <form action={deleteMyConsultation}>
        <input type="hidden" name="consultationId" value={consultation.id} />
        <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 hover:bg-red-400/20">Eliminar consulta</button>
      </form>
    </article>
  )
}

// ─── Pending submission card ──────────────────────────────────────────────────

function PendingSubmissionCard({ sub }: { sub: PendingExamSubmission }) {
  const answers = sub.user_exam_answers ?? []
  const questions = sub.exam.academy_exam_questions ?? []

  return (
    <article className={`${elevatedCardClassName} p-4 space-y-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{sub.exam.title}</p>
          <p className="text-sm text-muted-foreground">{sub.exam.courseName} / {sub.exam.chapterName}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{sub.userEmail}</p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>Enviado</p>
          <p>{formatDate(sub.submitted_at)}</p>
        </div>
      </div>

      <div className="space-y-3">
        {questions.map((q, idx) => {
          const answer = answers.find((a) => a.question_id === q.id)
          return (
            <div key={q.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-white/10 text-xs font-bold">{idx + 1}</span>
                <QuestionTypeIcon type={q.question_type} />
                <p className="text-sm font-medium">{q.question_text}</p>
              </div>

              {q.question_type === "multiple_choice" && (
                <div className="space-y-1">
                  {(q.options ?? []).map((opt, i) => {
                    const selected = answer?.selected_option_index === i
                    const correct = i === q.correct_option_index
                    return (
                      <div key={i} className={`flex items-center gap-2 rounded-lg px-2 py-1 text-xs ${correct ? "bg-emerald-400/10 text-emerald-200" : selected ? "bg-red-400/10 text-red-300" : "text-muted-foreground"}`}>
                        {selected ? "→ " : "   "}{opt}
                        {correct && <span className="ml-auto text-emerald-300">✓ correcta</span>}
                        {selected && !correct && <span className="ml-auto text-red-300">✗ elegida</span>}
                      </div>
                    )
                  })}
                </div>
              )}

              {q.question_type === "text" && (
                <p className="rounded-lg border border-white/10 bg-background/50 p-2 text-sm text-muted-foreground">
                  {answer?.text_answer || <em>Sin respuesta</em>}
                </p>
              )}

              {q.question_type === "file" && (
                answer?.file_storage_path ? (
                  <a href={answer.file_storage_path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-sky-400/20 bg-sky-400/[0.07] px-3 py-1.5 text-sm text-sky-200 hover:bg-sky-400/15">
                    <Paperclip className="size-4" /> {answer.file_name ?? "Ver archivo"}
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground">Sin archivo adjunto</p>
                )
              )}
            </div>
          )
        })}
      </div>

      <form action={gradeMyExamSubmission} className="grid gap-3 rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-3">
        <input type="hidden" name="submissionId" value={sub.id} />
        <p className="text-sm font-semibold text-violet-300">Calificar — puntaje mínimo para aprobar: {sub.exam.passing_score}%</p>
        <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
          <div className="space-y-1 text-sm">
            <span className="text-muted-foreground">Calificación (0-100)</span>
            <NumberInput name="score" defaultValue={0} placeholder="0" min={0} />
          </div>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Notas para el alumno</span>
            <textarea name="adminNotes" rows={2} placeholder="Retroalimentación, correcciones..." className={textareaClassName("w-full")} />
          </label>
        </div>
        <button className={`w-fit ${primaryButtonClassName}`}>Guardar calificación</button>
      </form>
    </article>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function TeacherPanelPage() {
  const user = await requireAcademyTeacher()

  const [teacher, courses, pendingSubmissions, pendingConsultations, recentComments] = await Promise.all([
    getTeacher(user.id),
    getTeacherCourses(user.id),
    getTeacherPendingExamSubmissions(user.id),
    getTeacherPendingConsultations(user.id),
    getTeacherRecentComments(user.id, 30),
  ])

  const publishedCourses = courses.filter((c) => c.is_published).length
  const totalChapters = courses.reduce((t, c) => t + (c.academy_chapters?.length ?? 0), 0)

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <NeuralBackground />

      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href={getAcademyMarketingHref()} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="font-semibold">Pirinai Academy</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-muted-foreground sm:block">{user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className={`${panelCardClassName} p-6`}>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.35em] text-violet-300">
            Pirinai Academy
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">Panel del profesor</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Gestiona tus cursos, capítulos, exámenes y responde las consultas de tus alumnos.
          </p>
        </header>

        {/* Stats */}
        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-5">
            <GraduationCap className="mb-3 size-5 text-violet-200" />
            <p className="text-sm text-violet-200/80">Mis cursos</p>
            <p className="mt-2 text-3xl font-bold text-violet-100">{courses.length}</p>
            <p className="mt-1 text-xs text-violet-100/70">{publishedCourses} publicados</p>
          </div>
          <div className="rounded-2xl border border-sky-400/20 bg-sky-400/10 p-5">
            <BookOpen className="mb-3 size-5 text-sky-200" />
            <p className="text-sm text-sky-200/80">Capítulos</p>
            <p className="mt-2 text-3xl font-bold text-sky-100">{totalChapters}</p>
          </div>
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-5">
            <ClipboardList className="mb-3 size-5 text-amber-200" />
            <p className="text-sm text-amber-200/80">Exámenes pendientes</p>
            <p className="mt-2 text-3xl font-bold text-amber-100">{pendingSubmissions.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5">
            <MessageCircle className="mb-3 size-5 text-emerald-200" />
            <p className="text-sm text-emerald-200/80">Consultas pendientes</p>
            <p className="mt-2 text-3xl font-bold text-emerald-100">{pendingConsultations.length}</p>
          </div>
        </section>

        {/* Profile */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-5 flex flex-wrap items-center gap-4">
            {teacher?.avatar_url ? (
              <img src={teacher.avatar_url} alt={teacher.display_name} className="size-16 rounded-full object-cover border border-white/10" />
            ) : (
              <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-violet-400/20 text-2xl font-bold text-violet-200">
                {(teacher?.display_name ?? user.email ?? "P")[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-300">Mi perfil</p>
              <h2 className="text-xl font-bold">{teacher?.display_name ?? "—"}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <form action={updateMyProfile} className="grid gap-3 max-w-xl">
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">Nombre para mostrar</span>
              <input name="displayName" defaultValue={teacher?.display_name ?? ""} className={inputClassName("w-full")} required />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">URL de avatar (opcional)</span>
              <input name="avatarUrl" defaultValue={teacher?.avatar_url ?? ""} placeholder="https://..." className={inputClassName("w-full")} />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">Bio (se muestra en los cursos)</span>
              <textarea name="bio" defaultValue={teacher?.bio ?? ""} rows={3} placeholder="Cuéntale a tus alumnos sobre ti..." className={textareaClassName("w-full")} />
            </label>
            <button className={`w-fit ${primaryButtonClassName}`}>Guardar perfil</button>
          </form>
        </section>

        {/* Courses */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Contenido</p>
            <h2 className="text-2xl font-bold">Mis cursos y capítulos</h2>
          </div>

          <form action={createMyCourse} className="mb-6 rounded-2xl border border-violet-400/20 bg-violet-400/[0.07] p-4">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-violet-300"><Plus className="size-4" /> Crear curso nuevo</h3>
            <div className="grid gap-3 lg:grid-cols-[1fr_220px_110px]">
              <input name="name" placeholder="Nombre del curso" className={inputClassName("w-full")} required />
              <input name="slug" placeholder="slug-opcional" className={inputClassName("w-full")} />
              <NumberInput name="sortOrder" placeholder="Orden" />
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              <textarea name="description" placeholder="Descripción del curso" rows={2} className={textareaClassName("w-full")} />
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">Portada</span>
                <CoverImageInput />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <CustomCheckbox name="isPublished">Publicar ahora</CustomCheckbox>
              <button className={primaryButtonClassName}>Crear curso</button>
            </div>
          </form>

          <div className="space-y-5">
            {courses.map((course) => <CourseTeacherCard key={course.id} course={course} />)}
            {courses.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                Todavía no tienes cursos asignados. Crea el primero arriba.
              </div>
            )}
          </div>
        </section>

        {/* Pending exam reviews */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-400">Evaluaciones</p>
            <h2 className="flex items-center gap-3 text-2xl font-bold">
              Exámenes pendientes de revisión
              {pendingSubmissions.length > 0 && (
                <span className="rounded-full bg-violet-400/20 px-3 py-1 text-sm font-bold text-violet-300">{pendingSubmissions.length}</span>
              )}
            </h2>
          </div>
          <div className="space-y-4">
            {pendingSubmissions.map((sub) => <PendingSubmissionCard key={sub.id} sub={sub} />)}
            {pendingSubmissions.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                No hay exámenes pendientes de revisión.
              </div>
            )}
          </div>
        </section>

        {/* Pending consultations */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-sky-400">Consultas</p>
            <h2 className="flex items-center gap-3 text-2xl font-bold">
              Consultas pendientes de respuesta
              {pendingConsultations.length > 0 && (
                <span className="rounded-full bg-sky-400/20 px-3 py-1 text-sm font-bold text-sky-300">{pendingConsultations.length}</span>
              )}
            </h2>
          </div>
          <div className="space-y-4">
            {pendingConsultations.map((c) => <PendingConsultationCard key={c.id} consultation={c} />)}
            {pendingConsultations.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                No hay consultas pendientes de respuesta.
              </div>
            )}
          </div>
        </section>

        {/* Comments moderation */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-indigo-400">Comunidad</p>
            <h2 className="flex items-center gap-3 text-2xl font-bold">
              Comentarios recientes
              {recentComments.length > 0 && (
                <span className="rounded-full bg-indigo-400/20 px-3 py-1 text-sm font-bold text-indigo-300">{recentComments.length}</span>
              )}
            </h2>
            <p className="text-sm text-muted-foreground">Últimos 30 comentarios en tus capítulos.</p>
          </div>
          <div className="space-y-2">
            {recentComments.map((c) => (
              <article key={c.id} className={`${elevatedCardClassName} flex items-start gap-3 p-3`}>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-400/20 text-xs font-bold text-indigo-200">
                  {(c.author_email.split("@")[0][0] ?? "?").toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-medium">{c.author_email.split("@")[0]}</span>
                    <span className="text-xs text-muted-foreground">{c.courseName} / {c.chapterName}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{formatDate(c.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{c.content}</p>
                </div>
                <form action={deleteMyComment} className="shrink-0">
                  <input type="hidden" name="commentId" value={c.id} />
                  <button
                    type="submit"
                    title="Eliminar comentario"
                    className="rounded-lg p-1.5 text-muted-foreground/50 hover:bg-red-400/15 hover:text-red-300"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </form>
              </article>
            ))}
            {recentComments.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                No hay comentarios recientes en tus capítulos.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
