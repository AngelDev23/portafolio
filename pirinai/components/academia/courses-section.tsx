"use client"

import Link from "next/link"
import { Zap, Globe, Megaphone, ArrowRight, type LucideIcon } from "lucide-react"
import { getAcademyCourseHref } from "@/lib/academy-url"
import { DevLabel } from "@/components/dev-label"
import { FullBleedBand, GRADS, M, V, C } from "@/components/academia/glass-kit"

interface Course {
  id: string
  num: string
  icon: LucideIcon
  title: string
  specializations: string[]
  href: string
  g: string
  accent: string
}

const courses: Course[] = [
  { id: "automations", num: "01", icon: Zap, title: "Automatizaciones con IA", specializations: ["Admin y backoffice", "Ventas y soporte", "Empleados digitales"], href: "/cursos/automatizaciones", g: GRADS[0], accent: M },
  { id: "apps", num: "02", icon: Globe, title: "Apps, Webs y Tools con IA", specializations: ["Webs de negocio", "Herramientas internas", "MVPs y apps"], href: "/cursos/apps", g: GRADS[1], accent: C },
  { id: "ads", num: "03", icon: Megaphone, title: "Ads y Contenido con IA", specializations: ["Inmobiliaria", "Ecommerce y producto", "Avatares e influencers"], href: "/cursos/ads", g: GRADS[2], accent: V },
]

export function CoursesSection() {
  return (
    <FullBleedBand label="❯ tracks // especialidades" scheme="streaks" blobs={[C, M, V]}>
      <DevLabel name="CoursesSection" />
      <h2 className="font-display text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">Tres caminos. Cero ruido.</h2>
      <p className="mt-4 max-w-xl text-base text-foreground/65 sm:text-lg">Elige la especialidad de tu nicho. No necesitas pasar por las que no te aplican.</p>

      <div id="courses" className="mt-14 grid items-stretch gap-x-6 gap-y-10 lg:grid-cols-3">
        {courses.map((course) => (
          <Link key={course.id} href={getAcademyCourseHref(course.href)} id={`course-${course.id}`} className="group relative block h-full scroll-mt-32">
            <CourseStack course={course} />
          </Link>
        ))}
      </div>
    </FullBleedBand>
  )
}

/* Pila de cards superpuestas (tipo módulo/libros). Las 2 de detrás se
   abanican al hover; la de arriba lleva el contenido. */
function CourseStack({ course }: { course: Course }) {
  const Icon = course.icon
  return (
    <div className="relative h-full">
      {/* papel 2 (más atrás) */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-2xl border border-white/10 bg-[#130b22] transition-transform duration-300 ease-out group-hover:-rotate-[5deg] group-hover:-translate-x-3 group-hover:translate-y-2"
        style={{ transform: "rotate(-3deg) translate(-6px, 8px)", boxShadow: `inset 0 0 0 1px ${course.accent}22` }}
      />
      {/* papel 1 (intermedio) */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-2xl border border-white/10 bg-[#180e2a] transition-transform duration-300 ease-out group-hover:rotate-[4deg] group-hover:translate-x-3 group-hover:translate-y-1"
        style={{ transform: "rotate(2deg) translate(5px, 4px)", boxShadow: `inset 0 0 0 1px ${course.accent}33` }}
      />

      {/* card de arriba — contenido (borde de gradiente + glass) */}
      <div
        className="relative h-full rounded-2xl p-px transition-transform duration-300 ease-out group-hover:-translate-y-1.5"
        style={{ background: course.g, backgroundSize: "200% 200%", animation: "gk-grad 8s ease infinite" }}
      >
        <div className="relative flex h-full flex-col overflow-hidden rounded-[15px] bg-[#0c0916]/85 p-6 backdrop-blur-xl">
          {/* lomo de libro */}
          <span aria-hidden className="absolute inset-y-3 left-0 w-1 rounded-r" style={{ background: course.g }} />

          <div className="mb-4 flex items-center justify-between pl-2">
            <span className="flex size-12 items-center justify-center rounded-xl" style={{ background: course.g }}>
              <Icon className="size-6 text-white" strokeWidth={1.6} />
            </span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-foreground/40">MÓDULO {course.num}</span>
          </div>

          <h3 className="pl-2 font-display text-lg font-bold leading-tight text-foreground">{course.title}</h3>

          <div className="mt-4 space-y-2 pl-2">
            {course.specializations.map((spec) => (
              <div key={spec} className="flex items-center gap-2 text-sm text-foreground/65 transition-colors group-hover:text-foreground/85">
                <span aria-hidden className="size-1.5 rounded-full" style={{ background: course.accent, boxShadow: `0 0 6px ${course.accent}` }} />
                {spec}
              </div>
            ))}
          </div>

          <div className="mt-auto flex items-center gap-1 pl-2 pt-5 text-xs font-semibold" style={{ color: course.accent }}>
            Ver módulo
            <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </div>
    </div>
  )
}
