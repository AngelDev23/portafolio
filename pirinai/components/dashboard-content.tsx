"use client";

import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { BookOpen, CheckCircle2, Clock3, PlayCircle, Wrench } from "lucide-react";

import { NeuralBackground } from "@/components/academia/neural-background";
import { SignOutButton } from "@/components/academia/sign-out-button";
import { getAcademyMarketingHref } from "@/lib/academy-url";
import type { CourseWithProgress } from "@/lib/academy-types";

interface DashboardContentProps {
  user: User;
  courses: CourseWithProgress[];
}

function courseStatus(course: CourseWithProgress) {
  if (course.progress?.completed_at) return "Completado";
  if (course.completedChapters > 0 || course.progress) return "En progreso";
  return "Nuevo";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Sin actividad";
  return new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(new Date(value));
}

export function DashboardContent({ user, courses }: DashboardContentProps) {
  const inProgress = courses
    .filter((course) => !course.progress?.completed_at)
    .sort((a, b) => {
      const aTime = a.progress?.updated_at ?? a.created_at;
      const bTime = b.progress?.updated_at ?? b.created_at;
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });
  const completed = courses.filter((course) => course.progress?.completed_at);
  const recentNotCompleted = inProgress.slice(0, 3);
  const totalChapters = courses.reduce((sum, course) => sum + course.totalChapters, 0);
  const completedChapters = courses.reduce((sum, course) => sum + course.completedChapters, 0);
  const globalProgress = totalChapters ? Math.round((completedChapters / totalChapters) * 100) : 0;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <NeuralBackground />

      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href={getAcademyMarketingHref()} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="font-semibold">Pirinai Academy</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:block">{user.email}</span>
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-400/15 px-4 py-2 text-sm font-semibold text-sky-200 backdrop-blur-sm transition-all hover:bg-sky-400/25 hover:border-sky-400/60"
            >
              <Wrench className="size-4" />
              <span className="hidden sm:inline">Herramientas</span>
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <section className="mb-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-sky-400/15 via-white/[0.04] to-accent/10 p-8 shadow-2xl shadow-sky-400/10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-cyan-300">Zona de alumno</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Tus cursos de IA, ordenados por progreso</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Continúa donde lo dejaste, abre los cursos más recientes que aún no has completado y guarda tu avance en la base de datos.
          </p>
          <div className="mt-6 rounded-2xl border border-white/10 bg-background/50 p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progreso global</span>
              <strong>{globalProgress}%</strong>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${globalProgress}%` }} />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{completedChapters}/{totalChapters} capítulos completados</p>
          </div>
        </section>

        <section className="mb-10 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <BookOpen className="mb-3 size-5 text-primary" />
            <p className="text-sm text-muted-foreground">Cursos disponibles</p>
            <p className="mt-2 text-3xl font-bold">{courses.length}</p>
          </div>
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-5">
            <Clock3 className="mb-3 size-5 text-amber-100" />
            <p className="text-sm text-amber-100/80">Pendientes / en progreso</p>
            <p className="mt-2 text-3xl font-bold text-amber-100">{inProgress.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5">
            <CheckCircle2 className="mb-3 size-5 text-emerald-200" />
            <p className="text-sm text-emerald-200/80">Completados</p>
            <p className="mt-2 text-3xl font-bold text-emerald-100">{completed.length}</p>
          </div>
        </section>

        {recentNotCompleted.length > 0 ? (
          <section className="mb-12">
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Recomendados</p>
              <h2 className="mt-2 text-2xl font-bold">Continúa estos cursos</h2>
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              {recentNotCompleted.map((course) => (
                <Link key={course.id} href={`/dashboard/cursos/${course.slug}`} className="group overflow-hidden rounded-2xl border border-primary/20 bg-primary/10 transition hover:-translate-y-1 hover:border-primary/50">
                  {course.cover_image_url ? (
                    <div className="aspect-video w-full overflow-hidden">
                      <img src={course.cover_image_url} alt={course.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                    </div>
                  ) : null}
                  <div className="p-5">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-primary">{courseStatus(course)}</p>
                    <h3 className="text-xl font-bold group-hover:text-primary">{course.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{course.description || "Curso de Pirinai Academy"}</p>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${course.progressPercent}%` }} />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                      <span>{course.progressPercent}% completado</span>
                      <span>{course.nextChapter ? "Continuar →" : "Abrir →"}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Biblioteca</p>
            <h2 className="mt-2 text-2xl font-bold">Todos los cursos</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <Link key={course.id} href={`/dashboard/cursos/${course.slug}`} className="group flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition hover:-translate-y-1 hover:border-primary/40 hover:bg-white/[0.07]">
                {course.cover_image_url ? (
                  <div className="aspect-video w-full overflow-hidden">
                    <img src={course.cover_image_url} alt={course.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{courseStatus(course)}</span>
                  <span className="text-sm text-muted-foreground">{course.progressPercent}%</span>
                </div>
                <h3 className="text-xl font-bold group-hover:text-primary">{course.name}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{course.description || "Sin descripción."}</p>
                <div className="mt-auto pt-6">
                  <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${course.progressPercent}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{course.completedChapters}/{course.totalChapters} capítulos</span>
                    <span className="inline-flex items-center gap-1 text-primary"><PlayCircle className="size-4" /> Abrir</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Última actividad: {formatDate(course.progress?.updated_at)}</p>
                </div>
                </div>
              </Link>
            ))}
          </div>

          {courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center">
              <BookOpen className="mx-auto mb-4 size-10 text-muted-foreground" />
              <h2 className="text-xl font-semibold">Aún no hay cursos publicados</h2>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">Muy pronto verás aquí tus cursos disponibles para empezar a aprender.</p>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}