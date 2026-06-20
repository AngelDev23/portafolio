"use client"

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

/* Scroll-reveal compartido para la landing de la academia.
   Un único IntersectionObserver para todos los nodos [data-reveal] — barato y
   sin re-render. El nodo arranca oculto (CSS) y se anima al entrar al viewport.
   La cascada se controla por `delay` (ms) o por `index` (índice en un grid). */

let io: IntersectionObserver | null = null

function getObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return null
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in")
            io?.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    )
  }
  return io
}

type RevealVariant = "up" | "fade" | "scale" | "left" | "right" | "blur"

export function Reveal({
  children,
  className = "",
  delay = 0,
  index,
  step = 80,
  variant = "up",
  style,
  as: Tag = "div",
}: {
  children: ReactNode
  className?: string
  /** retardo explícito en ms */
  delay?: number
  /** índice dentro de un grid — multiplica `step` para la cascada */
  index?: number
  /** ms entre elementos cuando se usa `index` */
  step?: number
  variant?: RevealVariant
  style?: CSSProperties
  as?: "div" | "section" | "li" | "span" | "article"
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = getObserver()
    // Sin soporte (o SSR ya pasó): mostrar sin animar.
    if (!obs) {
      el.classList.add("is-in")
      return
    }
    // Si ya está en viewport en el primer frame, el observer lo capta igual.
    obs.observe(el)
    return () => obs.unobserve(el)
  }, [])

  const d = delay || (index != null ? index * step : 0)

  return (
    <Tag
      ref={ref as never}
      data-reveal={variant}
      className={className}
      style={{ ...style, ["--reveal-d" as string]: `${d}ms` }}
    >
      {children}
    </Tag>
  )
}
