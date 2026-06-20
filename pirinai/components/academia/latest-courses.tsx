"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
import { getAcademyCourseHref } from "@/lib/academy-url"

type Course = {
  id: string
  slug: string
  name: string
  description: string | null
  cover_image_url: string | null
  price_cents: number | null
  created_at: string
}

function formatPrice(cents: number | null): string | null {
  if (cents === null || cents === undefined) return null
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

export function LatestCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const sectionRef = useRef<HTMLElement>(null)
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])

  // 1) Fetch the 2 latest published courses.
  useEffect(() => {
    let cancelled = false
    fetch("/api/latest-courses")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Course[]) => {
        if (!cancelled) setCourses(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // 2) Scroll-linked transforms: cada card y sus 2 sombras se mueven a
  //    velocidades distintas → sensación de papeles barajeándose.
  //    Aplicamos el transform directo via refs para evitar re-renders.
  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return

    let rafId = 0
    const apply = () => {
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      // progress 0 → cuando la sección acaba de entrar por el bottom del viewport
      //          1 → cuando ya salió por el top
      const totalRange = vh + rect.height
      const elapsed = vh - rect.top
      const p = Math.max(0, Math.min(1, elapsed / totalRange))

      // Bipolarizar: -1 (entrando) → 0 (centrado) → +1 (saliendo).
      const bip = p * 2 - 1

      cardRefs.current.forEach((card, idx) => {
        if (!card) return
        // Lado: card 0 inclina a la izq, card 1 a la dcha.
        const side = idx === 0 ? -1 : 1
        // Shift base sutil
        const mainShift = bip * 4 * side
        const mainRot = -0.8 * side + bip * 0.6 * side

        // Top card content
        const topCard = card.querySelector<HTMLDivElement>("[data-stack-top]")
        if (topCard) {
          topCard.style.transform = `rotate(${mainRot}deg) translateY(${mainShift}px)`
        }

        // Sombras detrás — más rotación y desplazamiento (parallax fuerte)
        const shadow1 = card.querySelector<HTMLDivElement>("[data-stack-shadow=\"1\"]")
        if (shadow1) {
          const r = 2.5 * side + bip * 1.5 * side
          const y = 6 + bip * 8 * side
          const x = 4 * side + bip * 3 * side
          shadow1.style.transform = `rotate(${r}deg) translate(${x}px, ${y}px)`
        }
        const shadow2 = card.querySelector<HTMLDivElement>("[data-stack-shadow=\"2\"]")
        if (shadow2) {
          const r = 4.5 * side + bip * 2.5 * side
          const y = 12 + bip * 14 * side
          const x = 8 * side + bip * 5 * side
          shadow2.style.transform = `rotate(${r}deg) translate(${x}px, ${y}px)`
        }
      })
    }

    const onScroll = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(apply)
    }

    apply() // initial
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [courses.length])

  // Hide section if <2 published courses — evita 1 card huérfana.
  if (courses.length < 2) return null

  return (
    <section
      ref={sectionRef}
      className="relative mb-14 sm:mb-20"
      aria-label="Últimos cursos"
    >
      <DevLabel name="LatestCourses" />

      <div className="text-center mb-10">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.32em] text-foreground/45 sm:text-xs">
          Catálogo express
        </p>
        <h3 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
          Nuestros últimos cursos <span className="gradient-text">express</span>.
        </h3>
        <p className="mt-3 text-base text-foreground/65 sm:text-lg">
          Directos al grano.
        </p>
      </div>

      <div className="grid gap-12 px-4 md:grid-cols-2 md:gap-14 md:px-0">
        {courses.map((course, i) => (
          <CourseCard
            key={course.id}
            course={course}
            index={i}
            assignRef={(el) => {
              cardRefs.current[i] = el
            }}
          />
        ))}
      </div>
    </section>
  )
}

function CourseCard({
  course,
  index,
  assignRef,
}: {
  course: Course
  index: number
  assignRef: (el: HTMLDivElement | null) => void
}) {
  const side = index === 0 ? -1 : 1
  // Initial static rotation/offset of shadows — el scroll las modifica encima.
  const initialShadow1 = `rotate(${2.5 * side}deg) translate(${4 * side}px, 6px)`
  const initialShadow2 = `rotate(${4.5 * side}deg) translate(${8 * side}px, 12px)`
  const initialTop = `rotate(${-0.8 * side}deg)`

  return (
    <div ref={assignRef} className="relative">
      {/* Shadow paper 2 (más detrás) */}
      <div
        aria-hidden
        data-stack-shadow="2"
        className="absolute inset-0 rounded-2xl border border-white/10 bg-foreground/[0.03] shadow-[0_10px_25px_-12px_rgba(0,0,0,0.4)]"
        style={{ transform: initialShadow2, transformOrigin: "center" }}
      />
      {/* Shadow paper 1 (intermedio) */}
      <div
        aria-hidden
        data-stack-shadow="1"
        className="absolute inset-0 rounded-2xl border border-white/10 bg-foreground/[0.05] shadow-[0_15px_30px_-12px_rgba(0,0,0,0.45)]"
        style={{ transform: initialShadow1, transformOrigin: "center" }}
      />

      {/* Top card — contenido real */}
      <Link
        href={getAcademyCourseHref(`/cursos/${course.slug}`)}
        data-stack-top
        className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-foreground/[0.025] backdrop-blur-sm transition-[border-color,box-shadow] duration-300 hover:border-primary/40 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.55)]"
        style={{ transform: initialTop, transformOrigin: "center", willChange: "transform" }}
      >
        {/* Cover */}
        {course.cover_image_url ? (
          <div className="relative aspect-video w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={course.cover_image_url}
              alt={course.name}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        ) : (
          <div
            className="aspect-video w-full"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.7 0.18 230 / 0.25), oklch(0.65 0.2 280 / 0.15) 60%, transparent)",
            }}
          />
        )}

        {/* Body */}
        <div className="p-6 sm:p-8">
          <h4 className="mb-3 text-balance text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {course.name}
          </h4>
          {course.description && (
            <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-foreground/70 sm:text-[0.95rem]">
              {course.description}
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-transform group-hover:translate-x-1">
              Ver curso
              <ArrowRight className="size-4" />
            </span>
            {(() => {
              const formatted = formatPrice(course.price_cents)
              if (!formatted) return null
              return (
                <span className="inline-flex items-baseline gap-1 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-base font-bold text-primary sm:text-lg">
                  {formatted}
                </span>
              )
            })()}
          </div>
        </div>
      </Link>
    </div>
  )
}
