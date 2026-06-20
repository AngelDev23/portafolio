"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { DepositModal } from "./deposit-modal"
import { DevLabel } from "@/components/dev-label"
import { MagneticButton } from "./magnetic-button"

const M = "#FF1A8C"
const C = "#00E5FF"

// Secuencia extraída del vídeo de despegue (frame-000.jpg … ).
const FRAME_COUNT = 61 // frames extraídos del vídeo de despegue
const IDLE_MAX = 5 // frames usados para el parpadeo del fuego en idle
const framePath = (i: number) => `/hero/launch/frame-${String(i).padStart(3, "0")}.jpg`

type Phase = "idle" | "launching" | "returning" | "success"

export function FinalCTA() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgsRef = useRef<HTMLImageElement[]>([])
  const frameRef = useRef(0)
  const rafRef = useRef(0)
  const idleDirRef = useRef(1)
  const phaseRef = useRef<Phase>("idle")
  const reducedRef = useRef(false)

  const [phase, setPhaseState] = useState<Phase>("idle")
  const [modalOpen, setModalOpen] = useState(false)

  const setPhase = (p: Phase) => {
    phaseRef.current = p
    setPhaseState(p)
  }

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const img = imgsRef.current[Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(frameRef.current)))]
    if (!img || !img.complete || !img.naturalWidth) return
    const cw = canvas.width
    const ch = canvas.height
    const ir = img.naturalWidth / img.naturalHeight
    const cr = cw / ch
    let w: number, h: number, x: number, y: number
    if (ir > cr) {
      h = ch
      w = ch * ir
      x = (cw - w) / 2
      y = 0
    } else {
      w = cw
      h = cw / ir
      x = 0
      y = (ch - h) / 2
    }
    ctx.clearRect(0, 0, cw, ch)
    ctx.drawImage(img, x, y, w, h)
  }, [])

  const idleTick = useCallback(() => {
    if (phaseRef.current !== "idle") return
    frameRef.current += idleDirRef.current * 0.22
    if (frameRef.current >= IDLE_MAX) {
      frameRef.current = IDLE_MAX
      idleDirRef.current = -1
    } else if (frameRef.current <= 0) {
      frameRef.current = 0
      idleDirRef.current = 1
    }
    draw()
    rafRef.current = requestAnimationFrame(idleTick)
  }, [draw])

  const startIdle = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    setPhase("idle")
    idleDirRef.current = 1
    rafRef.current = requestAnimationFrame(idleTick)
  }, [idleTick])

  const playTo = useCallback(
    (target: number, speed: number, onDone: () => void) => {
      cancelAnimationFrame(rafRef.current)
      const dir = target > frameRef.current ? 1 : -1
      const step = () => {
        frameRef.current += dir * speed
        if ((dir > 0 && frameRef.current >= target) || (dir < 0 && frameRef.current <= target)) {
          frameRef.current = target
          draw()
          onDone()
          return
        }
        draw()
        rafRef.current = requestAnimationFrame(step)
      }
      step()
    },
    [draw],
  )

  // setup: precarga + canvas + idle
  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const imgs: HTMLImageElement[] = []
    for (let i = 0; i < FRAME_COUNT; i++) {
      const im = new Image()
      im.src = framePath(i)
      imgs.push(im)
    }
    imgsRef.current = imgs

    const resize = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = window.innerWidth * dpr
      canvas.height = Math.round(window.innerHeight * 0.88) * dpr
      draw()
    }
    resize()
    window.addEventListener("resize", resize)

    if (imgs[0].complete) draw()
    else imgs[0].onload = draw

    if (reducedRef.current) {
      draw()
    } else {
      rafRef.current = requestAnimationFrame(idleTick)
    }

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener("resize", resize)
    }
  }, [draw, idleTick])

  const handleLaunch = () => {
    if (phaseRef.current !== "idle") return
    if (reducedRef.current) {
      setModalOpen(true)
      return
    }
    setPhase("launching")
    playTo(FRAME_COUNT - 1, 0.9, () => setModalOpen(true))
  }

  const handleSuccess = () => {
    setModalOpen(false)
    setPhase("success")
    if (!reducedRef.current) playTo(0, 0.8, () => {})
    else {
      frameRef.current = 0
      draw()
    }
  }

  const handleClose = () => {
    setModalOpen(false)
    if (phaseRef.current === "success") return
    if (reducedRef.current) {
      frameRef.current = 0
      draw()
      setPhase("idle")
      return
    }
    setPhase("returning")
    playTo(0, 0.8, startIdle)
  }

  const showCta = !modalOpen && (phase === "idle" || phase === "returning")
  const showThanks = phase === "success" && !modalOpen

  return (
    <section className="relative left-1/2 -mb-32 flex min-h-[88vh] w-screen -translate-x-1/2 items-start justify-center overflow-hidden">
      <DevLabel name="FinalCTA" />

      {/* secuencia de cohete (canvas) — chapa + reactor; despega/baja según estado */}
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0418]/85 via-[#0A0418]/35 to-transparent" />

      {/* CTA */}
      <div
        className={`relative z-10 mx-auto max-w-3xl px-6 pt-[12vh] text-center transition-opacity duration-500 ${showCta ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.32em] text-foreground/55 sm:text-xs">Última llamada</p>
        <h2 className="font-display text-balance text-4xl font-bold tracking-tight text-foreground drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-5xl lg:text-6xl">
          ¿Listo para <span style={{ backgroundImage: `linear-gradient(90deg, ${M}, ${C})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>despegar</span>?
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-foreground/80 drop-shadow sm:text-lg">
          Plazas limitadas para la próxima cohorte. Te avisamos en cuanto abramos.
        </p>
        <div className="mt-9 flex justify-center">
          <MagneticButton
            type="button"
            onClick={handleLaunch}
            aria-label="Unirse a la Academia"
            strength={0.4}
            className="rounded-full px-8 py-4 text-base font-bold uppercase tracking-wide text-white sm:text-lg"
            style={{ background: "linear-gradient(180deg, #FF1A8C 0%, #B8006A 100%)", boxShadow: `0 14px 44px -10px ${M}aa, inset 0 1px 0 rgba(255,255,255,0.3)` }}
          >
            Únete a la Academia
          </MagneticButton>
        </div>
        <p className="mt-5 text-xs text-foreground/45 drop-shadow sm:text-sm">Sin spam. Solo te escribimos cuando haya plaza.</p>
      </div>

      {/* Gracias (tras enviar email) */}
      <div className={`absolute inset-x-0 top-[12vh] z-10 mx-auto max-w-3xl px-6 text-center transition-opacity duration-700 ${showThanks ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.32em] sm:text-xs" style={{ color: C }}>Despegamos juntos</p>
        <h2 className="font-display text-balance text-3xl font-bold tracking-tight text-foreground drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-4xl lg:text-5xl">
          Gracias por tu interés
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-foreground/80 drop-shadow sm:text-lg">
          Nos pondremos en contacto contigo muy pronto.
        </p>
      </div>

      <DepositModal isOpen={modalOpen} onClose={handleClose} onSuccess={handleSuccess} plan="lifetime" source="final-cta-rocket" />
    </section>
  )
}
