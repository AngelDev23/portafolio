"use client"

import Link from "next/link"
import { ArrowRight, Sparkles, BookOpen, Building2, type LucideIcon } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
import { FullBleedBand, DEV, M, V, C } from "@/components/academia/glass-kit"

interface Tool {
  id: string
  icon: LucideIcon
  title: string
  desc: string
  href: string
}

const TOOLS: Tool[] = [
  { id: "#01", icon: Sparkles, title: "Prompt Refiner", desc: "Convierte cualquier idea vaga en un prompt maestro listo para tu stack.", href: "/tools/prompt-refiner" },
  { id: "#02", icon: BookOpen, title: "Biblioteca de Prompts", desc: "Cientos de prompts curados por categoría. Copia, ajusta y produce.", href: "/tools/prompt-library" },
  { id: "#03", icon: Building2, title: "Stack inmobiliario", desc: "Workflows listos para captación, cualificación y atención.", href: "/tools" },
]

const CHAMFER = "polygon(0 14px, 14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px))"

export function ToolsPreview() {
  return (
    <FullBleedBand label="❯ tools // acceso alumnos">
      <DevLabel name="ToolsPreview" />
      <style>{`@keyframes tw-reel{to{transform:rotate(360deg)}}@keyframes inmo-scroll{to{transform:translateY(-50%)}}@media (prefers-reduced-motion:reduce){.tw-anim{animation:none!important}}`}</style>
      <h2 className="font-display max-w-2xl text-balance text-3xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
        Herramientas privadas para acelerar tu producción.
      </h2>
      <p className="mt-4 max-w-xl text-base text-foreground/65 sm:text-lg">Cada card, un diseño y forma únicos. Dime el #ID que más te mole.</p>

      <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link href={TOOLS[0].href} className="block h-full"><CassetteCard tool={TOOLS[0]} /></Link>
        <Link href={TOOLS[1].href} className="block h-full"><GaugeCard tool={TOOLS[1]} /></Link>
        <Link href={TOOLS[2].href} className="block h-full"><FloppyCard tool={TOOLS[2]} /></Link>
      </div>

      <div className="mt-10">
        <Link href="/tools" className="group/btn inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/10">
          Ir a herramientas
          <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
        </Link>
      </div>
    </FullBleedBand>
  )
}

/* #01 — CASETE · forma con chaflán · hover: bobinas aceleran + PLAY */
function CassetteCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon
  return (
    <article className="group relative flex h-full flex-col p-4 transition-transform duration-300 hover:-translate-y-1.5" style={{ background: "linear-gradient(160deg, #2a1430, #140a1e)", clipPath: CHAMFER }}>
      {DEV && (
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-sm font-bold tracking-widest" style={{ color: M }}>{tool.id}</span>
        </div>
      )}
      <div className="rounded-md px-3 py-2.5" style={{ background: "linear-gradient(180deg, #f2eef7, #d8d0e4)" }}>
        <div className="flex items-center gap-2"><Icon className="size-4 text-[#2a1430]" strokeWidth={1.8} /><h3 className="font-display text-sm font-bold uppercase tracking-tight text-[#2a1430]">{tool.title}</h3></div>
      </div>
      <div className="relative mt-3 flex items-center justify-around rounded-md px-4 py-4 transition-shadow duration-300" style={{ background: "#0a0610", boxShadow: `inset 0 0 14px ${M}33` }}>
        <span className="h-px flex-1" style={{ background: `${M}55` }} />
        {[0, 1].map((r) => (
          <span key={r} className="relative mx-3 flex size-9 items-center justify-center rounded-full border-2" style={{ borderColor: `${M}88` }}>
            <span className="tw-anim absolute size-5 rounded-full border-2 border-dashed group-hover:[animation-duration:0.7s]" style={{ borderColor: M, animation: `tw-reel ${r ? 5 : 4}s linear infinite` }} />
            <span className="size-1.5 rounded-full" style={{ background: M }} />
          </span>
        ))}
        <span className="h-px flex-1" style={{ background: `${M}55` }} />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-foreground/60">{tool.desc}</p>
    </article>
  )
}

/* #02 — DIAL · forma con tope redondo · hover: aguja barre al máximo + glow */
function GaugeCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon
  return (
    <article className="group relative flex h-full flex-col items-center overflow-hidden rounded-[2.5rem] border border-white/10 p-6 text-center transition-transform duration-300 hover:-translate-y-1.5" style={{ background: "radial-gradient(120% 90% at 50% 0%, #052028, #0a0714)" }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: `radial-gradient(80% 50% at 50% 0%, ${C}22, transparent 70%)` }} />
      {DEV && (
        <div className="relative mb-2 flex w-full items-center">
          <span className="font-mono text-sm font-bold tracking-widest" style={{ color: C }}>{tool.id}</span>
        </div>
      )}
      <div className="relative mt-2 h-16 w-32">
        <svg viewBox="0 0 200 110" className="absolute inset-0 h-full w-full">
          <path d="M18 100 A82 82 0 0 1 182 100" fill="none" stroke={`${C}44`} strokeWidth="3" />
          {Array.from({ length: 9 }).map((_, i) => {
            const a = Math.PI - (i / 8) * Math.PI
            const x1 = 100 + Math.cos(a) * 78, y1 = 100 - Math.sin(a) * 78
            const x2 = 100 + Math.cos(a) * 66, y2 = 100 - Math.sin(a) * 66
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C} strokeWidth="2" opacity={0.7} />
          })}
        </svg>
        <span className="absolute bottom-[9px] left-1/2 h-14 w-0.5 origin-bottom -translate-x-1/2 -rotate-[42deg] rounded-full transition-transform duration-700 ease-out group-hover:rotate-[42deg]" style={{ background: C, boxShadow: `0 0 6px ${C}` }} />
        <span className="absolute bottom-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full" style={{ background: C, boxShadow: `0 0 8px ${C}` }} />
      </div>
      <Icon className="relative mt-3 size-6" style={{ color: C }} strokeWidth={1.6} />
      <h3 className="relative mt-2 font-display text-lg font-bold text-foreground">{tool.title}</h3>
      <p className="relative mt-1 text-sm leading-relaxed text-foreground/60">{tool.desc}</p>
    </article>
  )
}

/* #03 — DISQUETE · ventana de cristal con los workflows dentro */
function FloppyCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon
  const tiles = Array.from({ length: 24 }, (_, i) => (i % 4) + 1)
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl rounded-tr-[2.5rem] border border-white/10 p-4 transition-transform duration-300 hover:-translate-y-1.5" style={{ background: "linear-gradient(150deg, #3a1a52, #1a0f2e)" }}>
      {/* tornillos del disquete */}
      <span aria-hidden className="absolute right-3 top-12 size-1.5 rounded-full bg-white/20" />
      <span aria-hidden className="absolute bottom-3 left-3 size-1.5 rounded-full bg-white/15" />
      <span aria-hidden className="absolute bottom-3 right-3 size-1.5 rounded-full bg-white/15" />

      {DEV && (
        <div className="mb-3 flex items-center">
          <span className="font-mono text-sm font-bold tracking-widest" style={{ color: V }}>{tool.id}</span>
        </div>
      )}

      {/* obturador metálico (hub + slot que se abre al hover) */}
      <div className="relative mb-3 flex h-8 items-center gap-2">
        <span aria-hidden className="h-full w-7 rounded-sm" style={{ background: "linear-gradient(180deg,#d8dade,#8a8d94)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.8)" }} />
        <div className="relative h-full flex-1 overflow-hidden rounded-sm" style={{ background: "#0a0610" }}>
          <span className="absolute inset-y-0 left-2 my-auto h-4 w-8 rounded-sm" style={{ background: `${V}55` }} />
          <span className="absolute inset-y-0 right-0 w-1/2 rounded-sm transition-transform duration-300 ease-out group-hover:translate-x-[95%]" style={{ background: "linear-gradient(180deg,#d8dade,#9a9da4)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.8)" }} />
        </div>
      </div>

      {/* VENTANA DE CRISTAL con los workflows dentro */}
      <div className="relative flex-1 overflow-hidden rounded-md" style={{ background: "#08040f", boxShadow: `inset 0 0 0 1px ${V}55, inset 0 0 24px rgba(0,0,0,0.75)` }}>
        {/* collage de workflows en scroll (muchos) */}
        <div className="absolute inset-x-0 top-0 opacity-70">
          <div className="grid grid-cols-3 gap-0.5 tw-anim" style={{ animation: "inmo-scroll 16s linear infinite" }}>
            {[...tiles, ...tiles].map((n, i) => (
              <span key={i} className="relative block aspect-[4/3] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/hero/inmo/${n}.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
              </span>
            ))}
          </div>
        </div>
        {/* tinte de cristal + scanlines + reflejo */}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(160deg, ${M}1f, transparent 42%, ${C}1a)` }} />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30" style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 1px, transparent 1px 3px)" }} />
        <div aria-hidden className="pointer-events-none absolute -inset-x-1/4 -top-1/4 h-1/2 rotate-12" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.18), transparent)" }} />
        {/* etiqueta (texto original) sobre scrim */}
        <div className="absolute inset-x-0 bottom-0 p-3 pt-10" style={{ background: "linear-gradient(180deg, transparent, #08040f 55%)" }}>
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded" style={{ background: `linear-gradient(135deg, ${V}, ${M})` }}><Icon className="size-3.5 text-white" strokeWidth={1.8} /></span>
            <h3 className="font-display text-sm font-bold text-foreground">{tool.title}</h3>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-foreground/70">{tool.desc}</p>
        </div>
        {/* marco interior */}
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset ring-white/10" />
      </div>

    </article>
  )
}
