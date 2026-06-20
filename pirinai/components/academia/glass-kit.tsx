import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

/* Kit "glass + gradiente + full-bleed" del rebrand Pirinai.
   Bandas ancladas a ancho completo, cards de cristal con borde de
   gradiente tri-color (magenta/violeta/cian) y movimiento. */

export const M = "#FF1A8C"
export const V = "#A855F7"
export const C = "#00E5FF"

// Los identificadores #NN de las cards solo se muestran fuera de producción
// (dev + previews de Vercel), igual que <DevLabel>.
export const DEV = process.env.NEXT_PUBLIC_VERCEL_ENV !== "production"

export function grad(a: string, b: string, c: string) {
  return `linear-gradient(125deg, ${a} 0%, ${b} 55%, ${c} 115%)`
}
export const GRAD_MVC = grad(M, V, C)
export const GRAD_CVM = grad(C, V, M)
export const GRAD_VMC = grad(V, M, C)
export const GRADS = [GRAD_MVC, GRAD_CVM, GRAD_VMC]

function BandFX() {
  return (
    <style>{`
      @keyframes gk-grad{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
      @keyframes gk-blob{0%{transform:translate(0,0) scale(1)}50%{transform:translate(6%,-8%) scale(1.15)}100%{transform:translate(0,0) scale(1)}}
      @keyframes gk-sheen{0%{transform:translateX(-140%) skewX(-18deg)}100%{transform:translateX(260%) skewX(-18deg)}}
      @keyframes gk-aurora{0%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-7%) scaleY(1.18)}100%{transform:translateY(0) scaleY(1)}}
      @media (prefers-reduced-motion:reduce){.gk-anim{animation:none!important}}
    `}</style>
  )
}

export type BandScheme = "nebula" | "grid" | "streaks" | "spotlight" | "halftone" | "aurora"

function BandBg({ scheme, blobs }: { scheme: BandScheme; blobs: [string, string, string] }) {
  const dots = <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)", backgroundSize: "7px 7px" }} />
  if (scheme === "grid") {
    return (
      <>
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: `linear-gradient(${blobs[0]}33 1px, transparent 1px), linear-gradient(90deg, ${blobs[0]}33 1px, transparent 1px)`, backgroundSize: "44px 44px", maskImage: "radial-gradient(120% 100% at 50% 0%, black, transparent 80%)" }} />
        <div className="gk-anim absolute right-[-8%] top-[-20%] size-[45%] rounded-full opacity-25 blur-[110px]" style={{ background: blobs[1], animation: "gk-blob 20s ease-in-out infinite" }} />
      </>
    )
  }
  if (scheme === "streaks") {
    return (
      <>
        <div className="absolute -inset-x-1/4 inset-y-0 -skew-x-12 opacity-25" style={{ background: `repeating-linear-gradient(90deg, transparent 0 90px, ${blobs[0]}66 90px 94px, transparent 94px 200px)` }} />
        <div className="absolute -inset-x-1/4 inset-y-0 skew-x-12 opacity-15" style={{ background: `repeating-linear-gradient(90deg, transparent 0 130px, ${blobs[1]}66 130px 134px, transparent 134px 260px)` }} />
        {dots}
      </>
    )
  }
  if (scheme === "spotlight") {
    return (
      <>
        <div className="absolute inset-0" style={{ background: `radial-gradient(72% 65% at 50% -8%, ${blobs[0]}40, transparent 62%)` }} />
        <div className="absolute inset-0" style={{ boxShadow: "inset 0 0 220px 70px rgba(0,0,0,0.72)" }} />
        {dots}
      </>
    )
  }
  if (scheme === "halftone") {
    return (
      <>
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: `radial-gradient(${blobs[0]}cc 1.4px, transparent 1.7px)`, backgroundSize: "11px 11px", maskImage: "linear-gradient(180deg, black, transparent)" }} />
        <div className="gk-anim absolute bottom-[-30%] left-[-10%] size-[50%] rounded-full opacity-20 blur-[110px]" style={{ background: blobs[1], animation: "gk-blob 22s ease-in-out infinite" }} />
      </>
    )
  }
  if (scheme === "aurora") {
    return (
      <>
        <div className="gk-anim absolute -inset-y-1/4 left-[6%] w-1/4 rounded-[50%] opacity-25 blur-[70px]" style={{ background: blobs[0], animation: "gk-aurora 12s ease-in-out infinite" }} />
        <div className="gk-anim absolute -inset-y-1/4 left-[42%] w-1/4 rounded-[50%] opacity-20 blur-[70px]" style={{ background: blobs[1], animation: "gk-aurora 15s ease-in-out infinite reverse" }} />
        <div className="gk-anim absolute -inset-y-1/4 left-[74%] w-1/5 rounded-[50%] opacity-20 blur-[70px]" style={{ background: blobs[2], animation: "gk-aurora 18s ease-in-out infinite" }} />
        {dots}
      </>
    )
  }
  return (
    <>
      <div className="gk-anim absolute -left-[10%] top-[-30%] size-[55%] rounded-full opacity-30 blur-[90px]" style={{ background: blobs[0], animation: "gk-blob 16s ease-in-out infinite" }} />
      <div className="gk-anim absolute right-[-5%] top-[8%] size-[50%] rounded-full opacity-25 blur-[100px]" style={{ background: blobs[1], animation: "gk-blob 20s ease-in-out infinite reverse" }} />
      <div className="gk-anim absolute bottom-[-30%] left-[35%] size-[45%] rounded-full opacity-20 blur-[100px]" style={{ background: blobs[2], animation: "gk-blob 22s ease-in-out infinite" }} />
      {dots}
    </>
  )
}

/** Banda anclada a ancho completo. Cada sección pasa un `scheme` distinto. */
export function FullBleedBand({
  label,
  right,
  blobs = [M, C, V],
  scheme = "nebula",
  children,
}: {
  label: string
  right?: string
  blobs?: [string, string, string]
  scheme?: BandScheme
  children: ReactNode
}) {
  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden">
      <BandFX />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <BandBg scheme={scheme} blobs={blobs} />
      </div>
      <div className="relative border-y border-white/10 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-10">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.3em] text-foreground/55">{label}</span>
          {right ? <span className="font-mono text-[11px] tracking-[0.3em] text-foreground/40">{right}</span> : null}
        </div>
      </div>
      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-10">{children}</div>
    </section>
  )
}

/** Card de cristal con borde de gradiente animado. */
export function GradientCard({
  g,
  className = "",
  innerClassName = "p-6",
  children,
}: {
  g: string
  className?: string
  innerClassName?: string
  children: ReactNode
}) {
  return (
    <article
      className={`gk-anim group relative h-full overflow-hidden rounded-2xl p-px transition-transform duration-300 hover:-translate-y-1.5 ${className}`}
      style={{ background: g, backgroundSize: "200% 200%", animation: "gk-grad 8s ease infinite" }}
    >
      <div className={`relative h-full overflow-hidden rounded-[15px] bg-[#0c0916]/70 backdrop-blur-xl ${innerClassName}`}>
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[15px]">
          <div className="gk-anim absolute inset-y-0 w-1/3 opacity-0 group-hover:opacity-100" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)", animation: "gk-sheen 1.1s ease-in-out" }} />
        </div>
        <div className="relative h-full">{children}</div>
      </div>
    </article>
  )
}

/** Chip de icono en gradiente con halftone. */
export function GradChip({ icon: Icon, g, className = "size-12", iconClass = "size-6" }: { icon: LucideIcon; g: string; className?: string; iconClass?: string }) {
  return (
    <span className={`relative flex items-center justify-center overflow-hidden rounded-xl ${className}`} style={{ background: g, backgroundSize: "200% 200%", animation: "gk-grad 8s ease infinite" }}>
      <span aria-hidden className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)", backgroundSize: "5px 5px" }} />
      <Icon className={`relative ${iconClass} text-white drop-shadow`} strokeWidth={1.6} />
    </span>
  )
}

/** Texto con relleno de gradiente. */
export function gradientText(g: string) {
  return { backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } as const
}

/** Rejilla de píxeles que se encienden en oleada al hover del contenedor (group). */
export function PixelHover({ color = M, cols = 10, rows = 5, className = "" }: { color?: string; cols?: number; rows?: number; className?: string }) {
  const cells = cols * rows
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 grid ${className}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)`, ["--px" as string]: `${color}` }}
    >
      {Array.from({ length: cells }).map((_, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        return (
          <span
            key={i}
            className="bg-transparent transition-colors duration-200 ease-out group-hover:[background-color:var(--px)]"
            style={{ transitionDelay: `${(col + row) * 22}ms`, opacity: 0.22 }}
          />
        )
      })}
    </div>
  )
}

/** Nebulosa decorativa (blobs suaves) para anclar dentro de una card. */
export function Nebula({ a = M, b = C, className = "" }: { a?: string; b?: string; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute -left-1/4 -top-1/3 size-2/3 rounded-full opacity-30 blur-3xl" style={{ background: a }} />
      <div className="absolute -right-1/4 bottom-[-30%] size-2/3 rounded-full opacity-25 blur-3xl" style={{ background: b }} />
    </div>
  )
}
