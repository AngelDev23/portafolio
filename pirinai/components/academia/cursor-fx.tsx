"use client"

import { useEffect, useRef } from "react"

/* Cursor custom de la academia — rombo cian de precisión + rastro de
   partículas cian que se desvanecen. Solo desktop con puntero fino;
   respeta prefers-reduced-motion. */

const CYAN = "0, 229, 255"

export function CursorFX() {
  const dotRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const fine =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fine) return

    const dot = dotRef.current
    const canvas = canvasRef.current
    if (!dot || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    document.body.classList.add("cfx-on")

    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)
    const onResize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener("resize", onResize)

    type P = { x: number; y: number; vx: number; vy: number; life: number; size: number }
    const parts: P[] = []

    const onMove = (e: MouseEvent) => {
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) rotate(45deg)`
      // 1-2 partículas por movimiento, con leve dispersión
      const n = 1 + (Math.random() < 0.5 ? 1 : 0)
      for (let i = 0; i < n; i++) {
        parts.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          life: 1,
          size: 1.4 + Math.random() * 1.8,
        })
      }
      if (parts.length > 90) parts.splice(0, parts.length - 90)
    }
    window.addEventListener("mousemove", onMove, { passive: true })

    let raf = 0
    const loop = () => {
      ctx.clearRect(0, 0, w, h)
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]
        p.x += p.vx
        p.y += p.vy
        p.life -= 0.028
        if (p.life <= 0) {
          parts.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${CYAN}, ${p.life * 0.55})`
        ctx.fill()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      document.body.classList.remove("cfx-on")
      window.removeEventListener("resize", onResize)
      window.removeEventListener("mousemove", onMove)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="cfx2-trail" aria-hidden />
      <div ref={dotRef} className="cfx2-dot" aria-hidden />
    </>
  )
}
