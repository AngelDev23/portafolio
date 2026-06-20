"use client"

import { useEffect, useRef } from "react"

/* Fondo general de la academia — ONDAS DE SEÑAL (difuminadas) + PARTÍCULAS.
   Capa 1: líneas glowing muy difuminadas (mucho blur, poca opacidad) que
   ondulan en loop, respiran y se curvan con el ratón — presencia suave.
   Capa 2: partículas flotantes que derivan despacio, parpadean y envuelven los
   bordes. Original y on-brand. Respeta prefers-reduced-motion (frame estático). */

const PALETTE: Array<[number, number, number]> = [
  [168, 85, 247], // violeta
  [255, 26, 140], // magenta
  [0, 229, 255], // cian
]

type Wave = {
  color: [number, number, number]
  yBase: number
  amp: number
  freq: number
  speed: number
  drift: number
  width: number
  alpha: number
}

const WAVES: Wave[] = [
  { color: PALETTE[0], yBase: 0.22, amp: 42, freq: 0.0042, speed: 0.55, drift: 0.05, width: 2.6, alpha: 0.13 },
  { color: PALETTE[1], yBase: 0.38, amp: 64, freq: 0.0031, speed: -0.42, drift: 0.07, width: 3.2, alpha: 0.16 },
  { color: PALETTE[2], yBase: 0.54, amp: 52, freq: 0.0037, speed: 0.5, drift: 0.06, width: 2.8, alpha: 0.14 },
  { color: PALETTE[0], yBase: 0.7, amp: 70, freq: 0.0026, speed: -0.34, drift: 0.045, width: 3.4, alpha: 0.12 },
  { color: PALETTE[2], yBase: 0.85, amp: 46, freq: 0.0045, speed: 0.6, drift: 0.05, width: 2.4, alpha: 0.1 },
]

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: [number, number, number]
  phase: number
  twinkle: number
}

export function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: 0, y: 0, active: false })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0
    let H = 0
    let dpr = 1
    const particles: Particle[] = []

    const rnd = (a: number, b: number) => a + Math.random() * (b - a)

    const seedParticles = () => {
      const target = Math.min(70, Math.floor((W * H) / 26000))
      particles.length = 0
      for (let i = 0; i < target; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: rnd(-0.18, 0.18),
          vy: rnd(-0.14, 0.14),
          size: rnd(1.2, 3.2),
          color: PALETTE[(Math.random() * PALETTE.length) | 0],
          phase: Math.random() * Math.PI * 2,
          twinkle: rnd(0.6, 1.6),
        })
      }
    }

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      canvas.style.width = `${W}px`
      canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seedParticles()
    }
    resize()
    window.addEventListener("resize", resize)

    // Ratón suavizado (lerp) + intensidad de influencia que entra/sale gradual,
    // para que el bump de las ondas no dé tirones.
    const sm = { x: 0, y: 0 }
    let primed = false
    let inflS = 0

    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
      mouseRef.current.active = true
      if (!primed) {
        sm.x = e.clientX
        sm.y = e.clientY
        primed = true
      }
    }
    const onLeave = () => {
      mouseRef.current.active = false
    }
    window.addEventListener("mousemove", onMove, { passive: true })
    window.addEventListener("mouseleave", onLeave)

    let raf = 0
    const start = performance.now()
    const STEP = 14

    const frame = (loop: boolean) => {
      const t = (performance.now() - start) / 1000
      ctx.clearRect(0, 0, W, H)
      const m = mouseRef.current

      // suavizado del ratón + rampa de influencia (sin tirones)
      sm.x += (m.x - sm.x) * 0.09
      sm.y += (m.y - sm.y) * 0.09
      inflS += ((m.active ? 1 : 0) - inflS) * 0.05

      // ── Capa 1: ondas difuminadas ──
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      const mSigma2 = 2 * 190 * 190
      for (let w = 0; w < WAVES.length; w++) {
        const wv = WAVES[w]
        const [r, g, b] = wv.color
        const breathe = 0.72 + 0.28 * Math.sin(t * 0.6 + w * 1.3)
        const amp = wv.amp * breathe
        const baseY = H * (wv.yBase + wv.drift * Math.sin(t * 0.13 + w))

        ctx.beginPath()
        for (let x = -STEP; x <= W + STEP; x += STEP) {
          let y =
            baseY +
            Math.sin(x * wv.freq + t * wv.speed) * amp +
            Math.sin(x * wv.freq * 2.3 - t * wv.speed * 0.7) * amp * 0.32
          if (inflS > 0.001) {
            // atracción continua hacia la Y del cursor (gaussiana en X),
            // sin salto de signo → reacción fluida
            const dx = x - sm.x
            const g2 = Math.exp(-(dx * dx) / mSigma2)
            y += g2 * inflS * (sm.y - y) * 0.45
          }
          if (x === -STEP) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${wv.alpha})`
        ctx.lineWidth = wv.width
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.85)`
        ctx.shadowBlur = 52 // muy difuminado → casi vaho de luz
        ctx.stroke()
      }
      ctx.shadowBlur = 0

      // ── Capa 2: partículas flotantes ──
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        // envolver bordes
        if (p.x < -10) p.x = W + 10
        if (p.x > W + 10) p.x = -10
        if (p.y < -10) p.y = H + 10
        if (p.y > H + 10) p.y = -10

        const tw = 0.5 + 0.5 * Math.sin(t * p.twinkle + p.phase)
        const [r, g, b] = p.color
        const rad = p.size * (1.6 + tw * 0.8)
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad)
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.35 + tw * 0.3})`)
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
        ctx.beginPath()
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
      }

      if (loop) raf = requestAnimationFrame(() => frame(true))
    }

    if (reduced) frame(false)
    else raf = requestAnimationFrame(() => frame(true))

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0" style={{ zIndex: 0 }} aria-hidden />
}
