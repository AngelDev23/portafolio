import Link from "next/link"
import { redirect } from "next/navigation"
import {
  AlignLeft,
  BookMarked,
  BookOpen,
  Check,
  ClipboardList,
  FileText,
  Film,
  GraduationCap,
  Layers3,
  ListChecks,
  Newspaper,
  Paperclip,
  Plus,
  Tag,
  Trash2,
  Users,
  Video,
  Wand2,
} from "lucide-react"

import { CoverImageInput } from "@/components/academia/cover-image-input"
import { CustomSelect } from "@/components/academia/custom-select"
import { FileInput } from "@/components/academia/file-input"
import { NeuralBackground } from "@/components/academia/neural-background"
import { NumberInput } from "@/components/academia/number-input"
import { SignOutButton } from "@/components/academia/sign-out-button"
import { getAllMarketingPageConfigs, getAdminCourses, getAllTeachers, getContactRequests, getPendingConsultations, getPendingExamSubmissions, getPendingSeoSuggestions, getRecentComments, getSectorMediaConfigs, getSeoAuditRuns, getTeamMemberPhotos, getUseCaseConfigs } from "@/lib/academy-data"
import { MarketingVideoSlot } from "./marketing-video-slot"
import { UseCaseVideoSlot } from "./use-case-video-slot"
import { SectorMediaSlot } from "./sector-media-slot"
import { TeamPhotoSlot } from "./team-photo-slot"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"
import type { AcademyCourse, AcademyExam, ChapterComment, ContactRequest, MarketingPageConfig, PendingConsultation, PendingExamSubmission, SectorMediaConfig, SeoAuditRun, SeoSuggestion, TeacherWithEmail, TeamMemberPhoto, UseCaseConfig } from "@/lib/academy-types"
import { getAcademyMarketingHref } from "@/lib/academy-url"
import { AdminNavCards } from "./_shell"
import {
  addChapterFile,
  answerConsultation,
  approveSeoSuggestion,
  assignTeacherToCourse,
  createChapter,
  createCourse,
  createExam,
  createExamQuestion,
  createPrompt,
  deletePrompt,
  createTeacher,
  deleteAnyComment,
  deleteChapter,
  deleteChapterFile,
  deleteChapterVideo,
  deleteConsultation,
  deleteContactRequest,
  deleteCourse,
  deleteExam,
  deleteExamQuestion,
  deleteSubscription,
  gradeExamSubmission,
  rejectSeoSuggestion,
  replyToContact,
  revokeSubscription,
  saveSubscription,
  toggleTeacherActive,
  updateChapter,
  updateCourse,
  updateExam,
  updateExamQuestion,
  updatePrompt,
  updateTeacher,
} from "./actions"


function formatDate(value: string | null | undefined) {
  if (!value) return "—"
  return new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

function toDatetimeLocal(value: string | null | undefined) {
  if (!value) return ""
  return new Date(value).toISOString().slice(0, 16)
}

function inputClassName(extra = "") {
  return `min-h-11 rounded-xl border border-white/10 bg-background/70 px-3 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60 ${extra}`
}

function textareaClassName(extra = "") {
  return `rounded-xl border border-white/10 bg-background/70 px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60 ${extra}`
}

function checkboxClassName(extra = "") {
  return `peer sr-only ${extra}`
}

const panelCardClassName =
  "overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-sky-400/15 via-white/[0.04] to-accent/10 shadow-2xl shadow-sky-400/10 backdrop-blur-xl"

const sectionCardClassName =
  "rounded-3xl border border-white/10 bg-white/[0.03]"

const elevatedCardClassName =
  "rounded-2xl border border-white/10 bg-background/60"

const primaryButtonClassName =
  "cursor-pointer rounded-full border border-sky-400/40 bg-sky-400/15 px-4 py-2 text-sm font-semibold text-sky-200 backdrop-blur-sm transition-all hover:bg-sky-400/25 hover:border-sky-400/60"

function CheckboxLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="select-none text-sm text-muted-foreground transition peer-checked:text-cyan-100">
      {children}
    </span>
  )
}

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
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className={checkboxClassName()}
      />
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md border border-cyan-300/35 bg-background/70 text-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_0_18px_rgba(103,232,249,0.08)] transition group-hover:border-cyan-300/70 group-hover:shadow-[0_0_22px_rgba(103,232,249,0.16)] peer-checked:border-cyan-300 peer-checked:bg-cyan-300 peer-checked:text-background peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-300/50">
        <Check className="size-3.5 transition" />
      </span>
      <CheckboxLabel>{children}</CheckboxLabel>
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

function ExamAdminSection({ exam, chapterId }: { exam: AcademyExam; chapterId: string }) {
  const questions = exam.academy_exam_questions ?? []

  return (
    <div className="space-y-3">
      <form action={updateExam} className="grid gap-2">
        <input type="hidden" name="examId" value={exam.id} />
        <div className="grid gap-2 sm:grid-cols-[1fr_120px]">
          <input name="title" defaultValue={exam.title} placeholder="Título del examen" className={inputClassName("w-full")} required />
          <div className="space-y-1 text-xs">
            <span className="text-muted-foreground">% mínimo aprobado</span>
            <NumberInput name="passingScore" defaultValue={exam.passing_score} placeholder="70" />
          </div>
        </div>
        <textarea name="description" defaultValue={exam.description ?? ""} rows={2} placeholder="Descripción opcional del examen" className={textareaClassName("w-full")} />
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

              <form action={updateExamQuestion} className="grid gap-2 border-t border-white/10 pt-2">
                <input type="hidden" name="questionId" value={q.id} />
                <div className="grid gap-2 sm:grid-cols-[1fr_100px_80px]">
                  <input name="questionText" defaultValue={q.question_text} placeholder="Enunciado" className={inputClassName("w-full")} required />
                  <div className="space-y-1 text-xs">
                    <span className="text-muted-foreground">Tipo</span>
                    <CustomSelect
                      name="questionType"
                      defaultValue={q.question_type}
                      options={[
                        { value: "multiple_choice", label: "Selección múltiple" },
                        { value: "text", label: "Texto libre" },
                        { value: "file", label: "Archivo" },
                      ]}
                    />
                  </div>
                  <div className="space-y-1 text-xs">
                    <span className="text-muted-foreground">Orden</span>
                    <NumberInput name="sortOrder" defaultValue={q.sort_order} />
                  </div>
                </div>
                <textarea name="description" defaultValue={q.description ?? ""} rows={1} placeholder="Descripción / pista (opcional)" className={textareaClassName("w-full")} />
                <div className="space-y-1 text-xs">
                  <span className="text-muted-foreground">Opciones (una por línea, solo Selección múltiple)</span>
                  <textarea
                    name="options"
                    defaultValue={(q.options ?? []).join("\n")}
                    rows={3}
                    placeholder={"Opción A\nOpción B\nOpción C"}
                    className={textareaClassName("w-full font-mono")}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    Respuesta correcta (N°, solo Selección múltiple)
                    <NumberInput
                      name="correctOptionIndex"
                      defaultValue={q.correct_option_index !== null ? q.correct_option_index + 1 : 1}
                      min={1}
                      className="w-20"
                    />
                  </label>
                  <CustomCheckbox name="isRequired" defaultChecked={q.is_required}>Requerida</CustomCheckbox>
                  <button className={primaryButtonClassName}>Guardar pregunta</button>
                </div>
              </form>

              <form action={deleteExamQuestion}>
                <input type="hidden" name="questionId" value={q.id} />
                <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20">Eliminar pregunta</button>
              </form>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.05] p-3">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-violet-300">
          <Plus className="size-3.5" /> Agregar pregunta
        </p>
        <form action={createExamQuestion} className="grid gap-2">
          <input type="hidden" name="examId" value={exam.id} />
          <div className="grid gap-2 sm:grid-cols-[1fr_130px_80px]">
            <input name="questionText" placeholder="Enunciado de la pregunta" className={inputClassName("w-full")} required />
            <div className="space-y-1 text-xs">
              <span className="text-muted-foreground">Tipo</span>
              <CustomSelect
                name="questionType"
                defaultValue="multiple_choice"
                options={[
                  { value: "multiple_choice", label: "Selección múltiple" },
                  { value: "text", label: "Texto libre" },
                  { value: "file", label: "Archivo" },
                ]}
              />
            </div>
            <div className="space-y-1 text-xs">
              <span className="text-muted-foreground">Orden</span>
              <NumberInput name="sortOrder" defaultValue={questions.length} />
            </div>
          </div>
          <textarea name="description" rows={1} placeholder="Descripción / pista (opcional)" className={textareaClassName("w-full")} />
          <div className="space-y-1 text-xs">
            <span className="text-muted-foreground">Opciones (una por línea, solo Selección múltiple)</span>
            <textarea
              name="options"
              rows={3}
              placeholder={"Opción A\nOpción B\nOpción C\nOpción D"}
              className={textareaClassName("w-full font-mono")}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              Respuesta correcta (N°, solo Selección múltiple)
              <NumberInput name="correctOptionIndex" defaultValue={1} min={1} className="w-20" />
            </label>
            <CustomCheckbox name="isRequired" defaultChecked>Requerida</CustomCheckbox>
            <button className={primaryButtonClassName}>Agregar pregunta</button>
          </div>
        </form>
      </div>

      <form action={deleteExam}>
        <input type="hidden" name="examId" value={exam.id} />
        <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20">Eliminar examen completo</button>
      </form>
    </div>
  )
}

function CourseAdminCard({ course, teachers }: { course: AcademyCourse; teachers: TeacherWithEmail[] }) {
  const chapters = course.academy_chapters ?? []
  const totalFiles = chapters.reduce(
    (total, chapter) => total + (chapter.academy_chapter_files?.length ?? 0),
    0,
  )
  const totalExams = chapters.filter((ch) => (ch.academy_exams?.length ?? 0) > 0).length

  return (
    <article className={`${panelCardClassName} p-5`}>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-300">Curso</p>
              <h2 className="mt-1 text-2xl font-bold">{course.name}</h2>
              <p className="mt-1 font-mono text-xs text-muted-foreground">/cursos/{course.slug}</p>
              {course.teachers && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-violet-300">
                  <GraduationCap className="size-3" />
                  {course.teachers.display_name}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${course.is_published ? "bg-emerald-400/15 text-emerald-200" : "bg-zinc-400/15 text-zinc-200"}`}>
                {course.is_published ? "Publicado" : "Borrador"}
              </span>
              <form action={assignTeacherToCourse} className="flex items-center gap-2">
                <input type="hidden" name="courseId" value={course.id} />
                <select
                  name="teacherId"
                  defaultValue={course.teacher_id ?? ""}
                  className="rounded-xl border border-white/10 bg-background/70 px-2 py-1 text-xs text-muted-foreground outline-none focus:border-violet-400/50"
                >
                  <option value="">Sin profesor (admin)</option>
                  {teachers.filter((t) => t.is_active).map((t) => (
                    <option key={t.user_id} value={t.user_id}>{t.display_name}</option>
                  ))}
                </select>
                <button className="cursor-pointer rounded-full border border-violet-400/30 bg-violet-400/10 px-2 py-1 text-xs font-semibold text-violet-300 hover:bg-violet-400/20">
                  Asignar
                </button>
              </form>
            </div>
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

          <form action={updateCourse} className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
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
              <CustomCheckbox name="isPublished" defaultChecked={course.is_published}>
                Publicado
              </CustomCheckbox>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Orden
                <NumberInput name="sortOrder" defaultValue={course.sort_order} className="w-24" />
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Precio €
                <input
                  type="number"
                  name="priceEuros"
                  step="0.01"
                  min="0"
                  defaultValue={
                    course.price_cents !== null && course.price_cents !== undefined
                      ? (course.price_cents / 100).toFixed(2)
                      : ""
                  }
                  placeholder="—"
                  className={inputClassName("w-28")}
                />
              </label>
              <button className={primaryButtonClassName}>Guardar curso</button>
            </div>
          </form>

          <form action={deleteCourse}>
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
            <form action={createChapter} className="grid gap-3">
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
              <CustomCheckbox name="isPublished" defaultChecked>
                Publicado
              </CustomCheckbox>
              <button className={`w-fit ${primaryButtonClassName}`}>Añadir capítulo</button>
            </form>
          </div>

          <div className="space-y-3">
            {chapters.map((chapter) => {
              const exam = chapter.academy_exams?.[0] ?? null

              return (
                <section key={chapter.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <form action={updateChapter} className="grid gap-3">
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
                          <form action={deleteChapterVideo}>
                            <input type="hidden" name="chapterId" value={chapter.id} />
                            <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-2 py-0.5 text-xs font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20">Quitar</button>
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
                      <CustomCheckbox name="isPublished" defaultChecked={chapter.is_published}>
                        Publicado
                      </CustomCheckbox>
                      <button className={primaryButtonClassName}>Guardar capítulo</button>
                    </div>
                  </form>

                  {/* Chapter files */}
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
                          <form action={deleteChapterFile}>
                            <input type="hidden" name="fileId" value={file.id} />
                            <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20 hover:border-red-400/50">Eliminar</button>
                          </form>
                        </div>
                      ))}
                      {(chapter.academy_chapter_files ?? []).length === 0 ? <p className="text-sm text-muted-foreground">Sin archivos adjuntos.</p> : null}
                    </div>

                    <form action={addChapterFile} className="mt-3 grid gap-2">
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

                  {/* Exam section */}
                  <div className="mt-4 rounded-xl border border-violet-400/20 bg-violet-400/[0.05] p-3">
                    <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-300">
                      <GraduationCap className="size-4" /> Examen del capítulo
                    </p>

                    {exam ? (
                      <ExamAdminSection exam={exam} chapterId={chapter.id} />
                    ) : (
                      <form action={createExam} className="grid gap-2">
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

                  <form action={deleteChapter} className="mt-3">
                    <input type="hidden" name="chapterId" value={chapter.id} />
                    <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20 hover:border-red-400/50">Eliminar capítulo</button>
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

// ─── Use-case grid card ───────────────────────────────────────────────────────

// ─── Contact requests ─────────────────────────────────────────────────────────

function ContactRequestCard({ request }: { request: ContactRequest }) {
  return (
    <article className={`${elevatedCardClassName} p-4 space-y-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold">{request.name}</p>
            {request.company && (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-muted-foreground">
                {request.company}
              </span>
            )}
            {request.status === "replied" ? (
              <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                Respondido
              </span>
            ) : (
              <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
                Nuevo
              </span>
            )}
          </div>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">{request.email}</p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>Recibido</p>
          <p>{formatDate(request.created_at)}</p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Mensaje</p>
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{request.message}</p>
      </div>

      {request.status === "replied" && request.admin_reply && (
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3">
          <p className="mb-1 text-xs font-semibold text-emerald-400">Tu respuesta enviada · {formatDate(request.replied_at)}</p>
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">{request.admin_reply}</p>
        </div>
      )}

      {request.status === "new" && (
        <form action={replyToContact} className="grid gap-3 rounded-xl border border-sky-400/20 bg-sky-400/[0.06] p-3">
          <input type="hidden" name="requestId" value={request.id} />
          <p className="text-sm font-semibold text-sky-300">Responder por email</p>
          <textarea
            name="reply"
            required
            rows={4}
            placeholder={`Hola ${request.name},\n\n`}
            className={textareaClassName("w-full")}
          />
          <button className={`w-fit ${primaryButtonClassName}`}>Enviar respuesta</button>
        </form>
      )}

      <form action={deleteContactRequest}>
        <input type="hidden" name="requestId" value={request.id} />
        <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20">
          Eliminar mensaje
        </button>
      </form>
    </article>
  )
}

// ─── Pending consultations ────────────────────────────────────────────────────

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

      <form action={answerConsultation} className="grid gap-3 rounded-xl border border-sky-400/20 bg-sky-400/[0.06] p-3">
        <input type="hidden" name="consultationId" value={consultation.id} />
        <p className="text-sm font-semibold text-sky-300">Responder como profesor</p>
        <textarea
          name="answer"
          required
          rows={3}
          placeholder="Escribe la respuesta para el alumno..."
          className={textareaClassName("w-full")}
        />
        <button className={`w-fit ${primaryButtonClassName}`}>Enviar respuesta</button>
      </form>

      <form action={deleteConsultation}>
        <input type="hidden" name="consultationId" value={consultation.id} />
        <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20">
          Eliminar consulta
        </button>
      </form>
    </article>
  )
}

// ─── Pending submissions ──────────────────────────────────────────────────────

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

      <form action={gradeExamSubmission} className="grid gap-3 rounded-xl border border-sky-400/20 bg-sky-400/[0.06] p-3">
        <input type="hidden" name="submissionId" value={sub.id} />
        <p className="text-sm font-semibold text-sky-300">Calificar — puntaje mínimo para aprobar: {sub.exam.passing_score}%</p>
        <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
          <div className="space-y-1 text-sm">
            <span className="text-muted-foreground">Calificación (0-100)</span>
            <NumberInput name="score" defaultValue={0} placeholder="0" min={0} />
          </div>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Notas para el alumno</span>
            <textarea name="adminNotes" rows={2} placeholder="Retroalimentación, correcciones, observaciones..." className={textareaClassName("w-full")} />
          </label>
        </div>
        <button className={`w-fit ${primaryButtonClassName}`}>Guardar calificación</button>
      </form>
    </article>
  )
}

export default async function AcademyAdminPage() {
  const adminUser = await requireAcademyAdmin()
  const adminDb = createAdminClient()
  const [courses, teachers, pendingSubmissions, pendingConsultations, recentComments, { data: prompts }, contactRequests] = await Promise.all([
    getAdminCourses(),
    getAllTeachers(),
    getPendingExamSubmissions(),
    getPendingConsultations(),
    getRecentComments(50),
    adminDb.from("academy_prompts").select("id, title, description, content, category, model_tag, is_published, sort_order").order("sort_order").order("created_at", { ascending: false }),
    getContactRequests(),
  ])

  const publishedCourses = courses.filter((course) => course.is_published).length
  const totalChapters = courses.reduce((total, course) => total + (course.academy_chapters?.length ?? 0), 0)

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
            <span className="hidden text-sm text-muted-foreground sm:block">
              {adminUser.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className={`${panelCardClassName} p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.35em] text-sky-300">
                Pirinai Academy
              </p>
              <h1 className="text-3xl font-bold sm:text-4xl">Panel admin</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Gestiona alumnos, suscripciones y el contenido real de cursos.
              </p>
            </div>
          </div>
        </header>

        {/* Sub-rutas rápidas — resuelven el href según contexto (prod/dev/preview) */}
        <AdminNavCards
          items={[
            {
              href: "/admin/marketing",
              label: "Marketing",
              description: "Vídeos cuadrícula, sectores, fotos equipo, landings",
              icon: <Film className="size-5 text-emerald-300" />,
              tone: "emerald",
            },
            {
              href: "/admin/usuarios",
              label: "Usuarios",
              description: "Alumnos y suscripciones",
              icon: <Users className="size-5 text-amber-300" />,
              tone: "amber",
            },
            {
              href: "/admin/seo",
              label: "SEO Doctor",
              description: "Propuestas del agente",
              icon: <span className="text-base">🩺</span>,
              tone: "sky",
            },
            {
              href: "/admin/blog",
              label: "Blog",
              description: "Posts editoriales",
              icon: <Newspaper className="size-5 text-primary" />,
              tone: "primary",
            },
            {
              href: "/admin/tools",
              label: "Tools",
              description: "Tools y presets de generación",
              icon: <Wand2 className="size-5 text-accent" />,
              tone: "accent",
            },
          ]}
        />

        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-sky-400/20 bg-sky-400/10 p-5">
            <BookOpen className="mb-3 size-5 text-sky-200" />
            <p className="text-sm text-sky-200/80">Cursos publicados</p>
            <p className="mt-2 text-3xl font-bold text-sky-100">{publishedCourses}</p>
            <p className="mt-1 text-xs text-sky-100/60">{courses.length} cursos totales</p>
          </div>
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-5">
            <Layers3 className="mb-3 size-5 text-amber-200" />
            <p className="text-sm text-amber-200/80">Capítulos</p>
            <p className="mt-2 text-3xl font-bold text-amber-100">{totalChapters}</p>
            <p className="mt-1 text-xs text-amber-100/60">Con video, desc y archivos</p>
          </div>
          <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-5">
            <GraduationCap className="mb-3 size-5 text-violet-200" />
            <p className="text-sm text-violet-200/80">Pendientes revisar</p>
            <p className="mt-2 text-3xl font-bold text-violet-100">{pendingSubmissions.length}</p>
            <p className="mt-1 text-xs text-violet-100/60">Exámenes esperando corrección</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5">
            <Users className="mb-3 size-5 text-emerald-200" />
            <p className="text-sm text-emerald-200/80">Mensajes contacto</p>
            <p className="mt-2 text-3xl font-bold text-emerald-100">{contactRequests.length}</p>
            <p className="mt-1 text-xs text-emerald-100/70">Total en BD</p>
          </div>
        </section>

        {/* Teachers management */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-400">Equipo</p>
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <GraduationCap className="size-5 text-violet-300" />
              Profesores
            </h2>
            <p className="text-sm text-muted-foreground">Gestiona los profesores y asígnalos a cursos desde cada tarjeta.</p>
          </div>

          <form action={createTeacher} className="mb-6 rounded-2xl border border-violet-400/20 bg-violet-400/[0.06] p-4">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-violet-300"><Plus className="size-4" /> Añadir profesor</h3>
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr]">
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">Email del usuario</span>
                <input name="email" type="email" placeholder="email@ejemplo.com" className={inputClassName("w-full")} required />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">Nombre para mostrar</span>
                <input name="displayName" placeholder="Nombre del profesor" className={inputClassName("w-full")} required />
              </label>
            </div>
            <label className="mt-3 block space-y-1 text-sm">
              <span className="text-muted-foreground">Bio (opcional)</span>
              <textarea name="bio" rows={2} placeholder="Breve descripción del profesor..." className={textareaClassName("w-full")} />
            </label>
            <button className={`mt-3 w-fit ${primaryButtonClassName}`}>Crear profesor</button>
          </form>

          <div className="space-y-3">
            {teachers.map((teacher) => (
              <div key={teacher.user_id} className={`${elevatedCardClassName} p-4`}>
                <div className="flex flex-wrap items-start gap-4">
                  {teacher.avatar_url ? (
                    <img src={teacher.avatar_url} alt={teacher.display_name} className="size-12 rounded-full object-cover border border-white/10" />
                  ) : (
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-violet-400/20 text-lg font-bold text-violet-200">
                      {teacher.display_name[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{teacher.display_name}</p>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${teacher.is_active ? "bg-emerald-400/15 text-emerald-300" : "bg-zinc-400/15 text-zinc-400"}`}>
                        {teacher.is_active ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{teacher.email}</p>
                    {teacher.bio && <p className="mt-1 text-sm text-muted-foreground">{teacher.bio}</p>}
                  </div>
                  <form action={toggleTeacherActive}>
                    <input type="hidden" name="teacherId" value={teacher.user_id} />
                    <input type="hidden" name="isActive" value={teacher.is_active ? "false" : "true"} />
                    <button className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-sm transition-all ${teacher.is_active ? "border-red-400/30 bg-red-400/10 text-red-300 hover:bg-red-400/20" : "border-emerald-400/30 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"}`}>
                      {teacher.is_active ? "Desactivar" : "Reactivar"}
                    </button>
                  </form>
                </div>
                <form action={updateTeacher} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_180px]">
                  <input type="hidden" name="teacherId" value={teacher.user_id} />
                  <input name="displayName" defaultValue={teacher.display_name} placeholder="Nombre" className={inputClassName("w-full")} required />
                  <input name="avatarUrl" defaultValue={teacher.avatar_url ?? ""} placeholder="URL de avatar (opcional)" className={inputClassName("w-full")} />
                  <button className={primaryButtonClassName}>Guardar</button>
                </form>
                <label className="mt-2 block">
                  <form action={updateTeacher} className="flex gap-2">
                    <input type="hidden" name="teacherId" value={teacher.user_id} />
                    <input type="hidden" name="displayName" value={teacher.display_name} />
                    <textarea name="bio" defaultValue={teacher.bio ?? ""} rows={2} placeholder="Bio del profesor..." className={textareaClassName("flex-1")} />
                    <button className={`self-end ${primaryButtonClassName} w-auto`}>Bio</button>
                  </form>
                </label>
              </div>
            ))}
            {teachers.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                No hay profesores registrados. Añade el primero arriba.
              </div>
            )}
          </div>
        </section>

        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Contenido</p>
            <h2 className="text-2xl font-bold">Cursos y capítulos</h2>
          </div>

          <form action={createCourse} className="mb-6 rounded-2xl border border-sky-400/20 bg-sky-400/[0.07] p-4">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-sky-300"><Plus className="size-4" /> Crear curso nuevo</h3>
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
              <CustomCheckbox name="isPublished">
                Publicar ahora
              </CustomCheckbox>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Precio €
                <input
                  type="number"
                  name="priceEuros"
                  step="0.01"
                  min="0"
                  placeholder="—"
                  className={inputClassName("w-28")}
                />
              </label>
              <button className={primaryButtonClassName}>Crear curso</button>
            </div>
          </form>

          <div className="space-y-5">
            {courses.map((course) => <CourseAdminCard key={course.id} course={course} teachers={teachers} />)}
            {courses.length === 0 ? <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">Todavía no hay cursos. Crea el primero arriba.</div> : null}
          </div>
        </section>

        {/* Pending exam reviews */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-400">Evaluaciones</p>
            <h2 className="flex items-center gap-3 text-2xl font-bold">
              Exámenes pendientes de revisión
              {pendingSubmissions.length > 0 && (
                <span className="rounded-full bg-violet-400/20 px-3 py-1 text-sm font-bold text-violet-300">
                  {pendingSubmissions.length}
                </span>
              )}
            </h2>
          </div>

          <div className="space-y-4">
            {pendingSubmissions.map((sub) => (
              <PendingSubmissionCard key={sub.id} sub={sub} />
            ))}
            {pendingSubmissions.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                No hay exámenes pendientes de revisión.
              </div>
            )}
          </div>
        </section>

        {/* Contact requests */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">Contacto web</p>
            <h2 className="flex items-center gap-3 text-2xl font-bold">
              Mensajes de contacto
              {contactRequests.filter((r) => (r as ContactRequest).status === "new").length > 0 && (
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-sm font-bold text-amber-300">
                  {contactRequests.filter((r) => (r as ContactRequest).status === "new").length} nuevos
                </span>
              )}
            </h2>
            <p className="text-sm text-muted-foreground">
              Mensajes recibidos desde el formulario de contacto de pirinai.com. Las respuestas se envían por email al remitente.
            </p>
          </div>

          <div className="space-y-4">
            {(contactRequests as ContactRequest[]).map((r) => (
              <ContactRequestCard key={r.id} request={r} />
            ))}
            {contactRequests.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                No hay mensajes de contacto todavía.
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
                <span className="rounded-full bg-sky-400/20 px-3 py-1 text-sm font-bold text-sky-300">
                  {pendingConsultations.length}
                </span>
              )}
            </h2>
          </div>

          <div className="space-y-4">
            {pendingConsultations.map((c) => (
              <PendingConsultationCard key={c.id} consultation={c} />
            ))}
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
                <span className="rounded-full bg-indigo-400/20 px-3 py-1 text-sm font-bold text-indigo-300">
                  {recentComments.length}
                </span>
              )}
            </h2>
            <p className="text-sm text-muted-foreground">Últimos 50 comentarios de todos los capítulos.</p>
          </div>

          <div className="space-y-2">
            {recentComments.map((c) => (
              <article key={c.id} className={`${elevatedCardClassName} flex items-start gap-3 p-3`}>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-400/20 text-xs font-bold text-indigo-200">
                  {(c.author_email.split("@")[0][0] ?? "?").toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-semibold">{c.author_email.split("@")[0]}</span>
                    <span className="text-xs text-muted-foreground">{c.courseName} / {c.chapterName}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(c.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground/80 line-clamp-2">{c.content}</p>
                </div>
                <form action={deleteAnyComment} className="shrink-0">
                  <input type="hidden" name="commentId" value={c.id} />
                  <button
                    title="Eliminar comentario"
                    className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 backdrop-blur-sm transition-all hover:bg-red-400/20"
                  >
                    Eliminar
                  </button>
                </form>
              </article>
            ))}
            {recentComments.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                Todavía no hay comentarios de alumnos.
              </div>
            )}
          </div>
        </section>

        {/* Prompt Library management */}
        <section className={`${sectionCardClassName} p-4 sm:p-6`}>
          <div className="mb-6 flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">Herramientas</p>
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <BookMarked className="size-5 text-emerald-300" />
              Librería de Prompts
            </h2>
            <p className="text-sm text-muted-foreground">Añade y publica prompts curados para los alumnos.</p>
          </div>

          <form action={createPrompt} className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-emerald-300"><Plus className="size-4" /> Añadir prompt</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">Título</span>
                <input name="title" placeholder="Título del prompt" className={inputClassName("w-full")} required />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-sm">
                  <span className="text-muted-foreground">Categoría</span>
                  <input name="category" placeholder="general" className={inputClassName("w-full")} />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-muted-foreground">Modelo</span>
                  <input name="model_tag" placeholder="ChatGPT, Claude…" className={inputClassName("w-full")} />
                </label>
              </div>
            </div>
            <label className="mt-3 block space-y-1 text-sm">
              <span className="text-muted-foreground">Descripción (opcional)</span>
              <input name="description" placeholder="Breve descripción de para qué sirve este prompt" className={inputClassName("w-full")} />
            </label>
            <label className="mt-3 block space-y-1 text-sm">
              <span className="text-muted-foreground">Contenido del prompt</span>
              <textarea name="content" required rows={5} placeholder="Escribe aquí el texto del prompt…" className={textareaClassName("w-full")} />
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <CustomCheckbox name="is_published">Publicar inmediatamente</CustomCheckbox>
              <button className={primaryButtonClassName}>Crear prompt</button>
            </div>
          </form>

          <div className="space-y-3">
            {(prompts ?? []).map((prompt) => (
              <div key={prompt.id} className={`${elevatedCardClassName} p-4`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-semibold">{prompt.title}</p>
                      {prompt.model_tag && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 text-primary border border-primary/20 px-2 py-0.5 text-xs font-semibold">
                          <Tag className="size-3" />{prompt.model_tag}
                        </span>
                      )}
                      <span className="rounded-full px-2 py-0.5 text-xs font-bold bg-white/10 text-muted-foreground capitalize">{prompt.category}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${prompt.is_published ? "bg-emerald-400/15 text-emerald-300" : "bg-zinc-400/15 text-zinc-400"}`}>
                        {prompt.is_published ? "Publicado" : "Borrador"}
                      </span>
                    </div>
                    {prompt.description && <p className="text-xs text-muted-foreground">{prompt.description}</p>}
                  </div>
                  <form action={deletePrompt}>
                    <input type="hidden" name="id" value={prompt.id} />
                    <button className="rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 transition hover:bg-red-400/20">
                      <Trash2 className="size-3.5" />
                    </button>
                  </form>
                </div>
                <form action={updatePrompt} className="mt-3 space-y-2">
                  <input type="hidden" name="id" value={prompt.id} />
                  <div className="grid gap-2 sm:grid-cols-[1fr_120px_140px]">
                    <input name="title" defaultValue={prompt.title} placeholder="Título" className={inputClassName("w-full")} required />
                    <input name="category" defaultValue={prompt.category} placeholder="categoría" className={inputClassName("w-full")} />
                    <input name="model_tag" defaultValue={prompt.model_tag ?? ""} placeholder="Modelo (opcional)" className={inputClassName("w-full")} />
                  </div>
                  <input name="description" defaultValue={prompt.description ?? ""} placeholder="Descripción (opcional)" className={inputClassName("w-full")} />
                  <textarea name="content" defaultValue={prompt.content} rows={4} className={textareaClassName("w-full font-mono text-xs")} required />
                  <div className="flex items-center justify-between gap-3">
                    <CustomCheckbox name="is_published" defaultChecked={prompt.is_published}>Publicado</CustomCheckbox>
                    <button className={`w-fit ${primaryButtonClassName}`}>Guardar</button>
                  </div>
                </form>
              </div>
            ))}
            {(prompts ?? []).length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
                No hay prompts. Añade el primero arriba.
              </div>
            )}
          </div>
        </section>

      </div>
    </main>
  )
}
