"use client"

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react"

/* Botón magnético con text-flip. El cuerpo se desplaza hacia el cursor (lerp
   suave) y vuelve al salir. El label hace flip vertical en hover. Desktop con
   puntero fino; en táctil / reduced-motion es un botón normal. */

export function MagneticButton({
  children,
  strength = 0.3,
  className = "",
  flip = true,
  ...props
}: {
  children: ReactNode
  /** 0–1, cuánto sigue el botón al cursor */
  strength?: number
  flip?: boolean
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fine =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fine) return

    let cx = 0
    let cy = 0
    let raf = 0
    const cur = { x: 0, y: 0 }

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      cx = (e.clientX - (r.left + r.width / 2)) * strength
      cy = (e.clientY - (r.top + r.height / 2)) * strength
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onLeave = () => {
      cx = 0
      cy = 0
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const tick = () => {
      cur.x += (cx - cur.x) * 0.18
      cur.y += (cy - cur.y) * 0.18
      el.style.transform = `translate(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px)`
      if (Math.abs(cur.x - cx) > 0.1 || Math.abs(cur.y - cy) > 0.1) {
        raf = requestAnimationFrame(tick)
      } else {
        el.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`
        raf = 0
      }
    }

    el.addEventListener("mousemove", onMove)
    el.addEventListener("mouseleave", onLeave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener("mousemove", onMove)
      el.removeEventListener("mouseleave", onLeave)
    }
  }, [strength])

  const label =
    flip && typeof children === "string" ? (
      <span className="flip">
        <span className="flip-inner">
          <span className="flip-t">{children}</span>
          <span className="flip-b">{children}</span>
        </span>
      </span>
    ) : (
      children
    )

  return (
    <button ref={ref} className={`mag flip-host ${className}`} {...props}>
      {label}
    </button>
  )
}
