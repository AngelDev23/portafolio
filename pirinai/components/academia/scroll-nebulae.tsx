"use client"

import { useEffect, useRef, useState } from "react"

interface Nebula {
  color: string // rgb tuple, sin "rgb()"
  x: string
  y: string
  size: string
  center: number // scrollY donde esta nebulosa alcanza su pico
  anim: string // keyframe + duración
}

// Solo paleta Pirinai. El color del fondo general transiciona al hacer scroll,
// y cada nebulosa deriva/respira en continuo.
const NEBULAE: Nebula[] = [
  { color: "255, 26, 140", x: "15%", y: "24%", size: "76vmax", center: 0, anim: "neb-a 22s ease-in-out infinite" },
  { color: "0, 229, 255", x: "82%", y: "40%", size: "68vmax", center: 750, anim: "neb-b 28s ease-in-out infinite" },
  { color: "168, 85, 247", x: "28%", y: "76%", size: "80vmax", center: 1500, anim: "neb-c 25s ease-in-out infinite" },
  { color: "255, 26, 140", x: "78%", y: "20%", size: "66vmax", center: 2250, anim: "neb-b 31s ease-in-out infinite reverse" },
  { color: "0, 229, 255", x: "20%", y: "84%", size: "72vmax", center: 3000, anim: "neb-a 27s ease-in-out infinite reverse" },
  { color: "184, 0, 106", x: "70%", y: "66%", size: "66vmax", center: 3750, anim: "neb-c 24s ease-in-out infinite" },
]

const RANGE = 1100 // px de scroll sobre los que cada nebulosa sube y baja
const MAX_OPACITY = 0.5

export function ScrollNebulae() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)

    let raf = 0
    const apply = () => {
      const y = window.scrollY
      const container = containerRef.current
      if (!container) return
      const children = container.children
      for (let i = 0; i < NEBULAE.length; i++) {
        const d = Math.abs(y - NEBULAE[i].center)
        const opacity = Math.max(0, 1 - d / RANGE) * MAX_OPACITY
        const el = children[i] as HTMLElement | undefined
        if (el) el.style.opacity = opacity.toString()
      }
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  if (!mounted) return null

  return (
    <div ref={containerRef} aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 0 }}>
      <style>{`
        @keyframes neb-a{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-34%,-62%) scale(1.22)}}
        @keyframes neb-b{0%,100%{transform:translate(-50%,-50%) scale(1.08)}50%{transform:translate(-66%,-36%) scale(0.86)}}
        @keyframes neb-c{0%,100%{transform:translate(-50%,-50%) scale(0.92)}33%{transform:translate(-40%,-36%) scale(1.2)}66%{transform:translate(-62%,-58%) scale(1.05)}}
        @media (prefers-reduced-motion:reduce){.neb{animation:none!important}}
      `}</style>
      {NEBULAE.map((nebula, i) => (
        <div
          key={i}
          className="neb absolute rounded-full"
          style={{
            left: nebula.x,
            top: nebula.y,
            width: nebula.size,
            height: nebula.size,
            background: `radial-gradient(circle, rgba(${nebula.color}, 0.7) 0%, rgba(${nebula.color}, 0.35) 22%, rgba(${nebula.color}, 0.1) 48%, transparent 70%)`,
            filter: "blur(70px)",
            opacity: 0,
            mixBlendMode: "screen",
            willChange: "transform, opacity",
            animation: nebula.anim,
            transition: "opacity 0.2s linear",
          }}
        />
      ))}
    </div>
  )
}
