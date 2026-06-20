import { Bot, Megaphone, TrendingUp, Users, Wallet, Wrench, type LucideIcon } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
import { FullBleedBand, GradChip, GRADS, M, V, C } from "@/components/academia/glass-kit"

interface St {
  id: string
  icon: LucideIcon
  value: string
  label: string
  accent: string
  g: string
}

const stats: St[] = [
  { id: "07", icon: Wrench, value: "Practitioners enseñan", label: "Los que dan clase automatizan, animan y construyen con IA cada día. No instructores fulltime.", accent: M, g: GRADS[0] },
  { id: "08", icon: Users, value: "Transformación vivida", label: "Equipo de 7, 2 años reconvirtiéndonos. Animadores con +20 años pasaron a workflows con IA.", accent: C, g: GRADS[1] },
  { id: "09", icon: Wallet, value: "Más euros, menos horas", label: "Tu PYME no necesita papers de transformers. Necesita facturar más y recuperar tiempo.", accent: M, g: GRADS[2] },
  { id: "10", icon: Megaphone, value: "Cabeza de marketing", label: "Te enseñamos a usar la IA para captar, convertir y retener clientes. Sin estrategia no factura.", accent: C, g: GRADS[0] },
  { id: "11", icon: Bot, value: "Sistemas vivos", label: "Lo que enseñamos corre en nuestros productos. En clase ves algo que se ejecuta hoy mismo.", accent: M, g: GRADS[1] },
  { id: "12", icon: TrendingUp, value: "Track record", label: "+11.000M visitas y apps con +1M descargas. La IA solo hace que lo hagamos más rápido.", accent: C, g: GRADS[2] },
]

/** Fila de perforaciones (se mueve con la cinta). */
function PerfRow() {
  return (
    <div className="flex items-center justify-around px-2 py-1.5" style={{ background: "#141417" }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} className="h-2 w-3.5 rounded-[2px]" style={{ background: "#0A0418", boxShadow: "inset 0 0 2px rgba(0,0,0,0.9)" }} />
      ))}
    </div>
  )
}

/** Fotograma en negativo (look revelado), con leve brillo de acento. */
function Frame({ s }: { s: St }) {
  const Icon = s.icon
  return (
    <div className="relative w-[300px] shrink-0 border-r border-black/50 sm:w-[340px]" style={{ background: "#0a0a0d" }}>
      <PerfRow />
      <div className="relative px-7 py-7">
        {/* brillo de acento (negativo) */}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(62% 70% at 50% 38%, ${s.accent}1f, transparent 72%)` }} />
        <span aria-hidden className="pointer-events-none absolute inset-2.5 rounded-sm ring-1 ring-inset ring-white/5" />
        <div className="relative flex flex-col items-center text-center">
          <span className="mb-3 font-mono text-[9px] tracking-[0.25em] text-white/35">FRAME_{s.id}</span>
          <GradChip icon={Icon} g={s.g} className="mb-3 size-11" iconClass="size-5" />
          <h3 className="font-display text-base font-bold leading-tight text-foreground" style={{ textShadow: `0 0 14px ${s.accent}44` }}>{s.value}</h3>
          <p className="mt-2 text-xs leading-relaxed text-foreground/55">{s.label}</p>
        </div>
      </div>
      <PerfRow />
    </div>
  )
}

/** Cinta de film full-width que rueda (única animación). */
function FilmStrip({ items, tilt, reverse }: { items: St[]; tilt: string; reverse?: boolean }) {
  const track = [...items, ...items, ...items, ...items] // 4× para loop sin cortes
  return (
    <div className="relative w-[104vw] overflow-hidden" style={{ marginLeft: "calc(50% - 52vw)", transform: tilt, boxShadow: "0 26px 60px -24px rgba(0,0,0,0.85)" }}>
      <div className="film-track flex w-max" style={{ animation: "film-roll 48s linear infinite", animationDirection: reverse ? "reverse" : "normal" }}>
        {track.map((s, i) => (
          <Frame key={i} s={s} />
        ))}
      </div>
      {/* brillo que barre la cinta */}
      <div aria-hidden className="film-sheen pointer-events-none absolute inset-y-0 w-40 -skew-x-12" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.10), transparent)", animation: "film-sheen 7s ease-in-out infinite", animationDelay: reverse ? "3.5s" : "0s" }} />
    </div>
  )
}

export function AcademyStats() {
  return (
    <FullBleedBand label="❯ por qué nosotros" scheme="aurora" blobs={[M, V, C]}>
      <DevLabel name="AcademyStats" />
      <style>{`
        @keyframes film-roll{to{transform:translateX(-25%)}}
        @keyframes film-sheen{0%{transform:translateX(-20vw) skewX(-12deg)}100%{transform:translateX(120vw) skewX(-12deg)}}
        @media (prefers-reduced-motion:reduce){.film-track,.film-sheen{animation:none!important}}
      `}</style>
      <h2 className="font-display max-w-3xl text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
        Aprende a automatizar tu empresa. Te enseñamos. Gana tiempo para lo importante <span aria-hidden>🍹</span>
      </h2>
      <p className="mt-4 max-w-xl text-base text-foreground/65 sm:text-lg">IA aplicada para ganar dinero y tiempo. Practitioners activos, no profesores fulltime.</p>

      <div className="mt-16">
        <FilmStrip items={stats} tilt="rotate(-1deg)" />
      </div>
    </FullBleedBand>
  )
}
