"use client"

import { FileText, Tag, Workflow, Bot, type LucideIcon } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
import { FullBleedBand, PixelHover, DEV, M, V, C } from "@/components/academia/glass-kit"

interface Mat {
  id: string
  icon: LucideIcon
  number: string
  label: string
}

const M13 = { id: "#13", icon: FileText, number: "300+", label: "Prompts funcionales" }
const M14 = { id: "#14", icon: Tag, number: "200+", label: "Tags de prompting" }
const M15 = { id: "#15", icon: Workflow, number: "50+", label: "ComfyUI Workflows" }
const M16 = { id: "#16", icon: Bot, number: "10+", label: "Plantillas de agentes" }

// Prompts reales que desfilan dentro del osciloscopio (#13).
const PROMPTS = [
  "Retrato cinematográfico, luz de ventana suave, 85mm, fondo desenfocado",
  "Foto de producto: frasco de perfume sobre mármol con reflejos, estudio",
  "Piso reformado estilo nórdico, luz natural cálida, gran angular inmobiliario",
  "Anuncio UGC vertical: chica probando una crema facial, luz natural, 9:16",
  "Plano cinematográfico de un coche de noche bajo la lluvia, neón",
  "Avatar de marca: hombre joven sonriendo, fondo de estudio, luz de aro",
  "Mockup de app en iPhone sobre fondo degradado pastel, limpio",
  "Reel de cocina a cámara lenta, vapor y primer plano apetitoso, 4K",
  "Cartel minimalista para cafetería, tipografía grande, paleta tierra",
  "Loft industrial de hormigón y madera, atardecer por los ventanales",
  "Influencer IA paseando por Tokio de noche, luces de neón, editorial",
  "Render de zapatilla deportiva flotando, fondo limpio, sombras suaves",
  "Salón luminoso con vistas al mar, decoración moderna, hora dorada",
  "Spot de bebida energética con salpicaduras, cámara rápida, alto contraste",
  "Producto cosmético sujeto por unas manos, piel natural, primer plano",
  "Vídeo de dron sobre una urbanización nueva al amanecer, cinematográfico",
  "Avatar hablando a cámara explicando un producto, fondo de oficina",
  "Cocina moderna con isla de mármol blanco, luz difusa de mañana",
  "Anuncio inmobiliario: fachada de chalet con jardín, cielo despejado",
  "Bodegón de comida saludable, plano cenital, fondo de madera clara",
  "Personaje 3D estilo Pixar saludando, iluminación suave, fondo neutro",
  "Transformación antes/después de una reforma, transición suave de vídeo",
  "Modelo con vestido rojo, estudio, fondo negro, iluminación dramática",
  "Dormitorio acogedor con luz cálida de tarde y textiles naturales",
  "Anuncio de coche eléctrico atravesando un paisaje al atardecer, épico",
  "Producto tecnológico girando 360º, fondo oscuro degradado, reflejos",
  "Reel motivacional con texto en pantalla, fondo cinematográfico, ritmo",
  "Hamburguesa gourmet con ingredientes cayendo a cámara superlenta",
  "Ático nocturno iluminado con vistas a la ciudad, fotografía inmobiliaria",
  "Mockup de web en portátil sobre escritorio minimalista, luz suave",
  "Vista aérea de una playa al amanecer, agua turquesa, dron 4K",
  "Lookbook de moda en exterior urbano, luz natural, estilo editorial",
]

export function StudentMaterials() {
  return (
    <FullBleedBand label="❯ material // incluido en cada curso" scheme="halftone" blobs={[V, M, C]}>
      <DevLabel name="StudentMaterials" />
      <style>{`@keyframes mt-wave{to{transform:translateX(-50%)}}@keyframes mt-words{to{transform:translateY(-50%)}}@media (prefers-reduced-motion:reduce){.mt-anim,.mt-words{animation:none!important}}`}</style>
      <h2 className="font-display text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Material del alumno</h2>
      <p className="mt-3 max-w-xl text-base text-foreground/60">Todo lo que te llevas el primer día.</p>

      <div className="mt-10 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Oscilloscope m={M13} />
        <Counter m={M14} />
        <Polaroid m={M15} />
        <Chip m={M16} />
      </div>
    </FullBleedBand>
  )
}

/* #13 — OSCILOSCOPIO · onda animada · hover: la onda gana amplitud (scaleY) */
function Oscilloscope({ m }: { m: Mat }) {
  const Icon = m.icon
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-white/10 p-4" style={{ background: "linear-gradient(160deg, #1a0a1e, #0c0512)" }}>
      {DEV && <div className="mb-3 flex items-center"><span className="font-mono text-sm font-bold tracking-widest" style={{ color: M }}>{m.id}</span></div>}
      <div className="relative h-20 overflow-hidden rounded-md" style={{ background: "#05030a", boxShadow: `inset 0 0 16px ${M}33` }}>
        <span aria-hidden className="absolute inset-0 opacity-30" style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 6px), repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 6px)" }} />
        {/* stream de prompts reales en rosa */}
        <div className="absolute inset-0 overflow-hidden px-2.5 py-1">
          <div className="mt-words flex flex-col gap-1.5 group-hover:[animation-duration:9s]" style={{ animation: "mt-words 30s linear infinite" }}>
            {[...PROMPTS, ...PROMPTS].map((p, i) => (
              <span key={i} className="block font-mono text-[9px] leading-snug" style={{ color: M, textShadow: `0 0 6px ${M}55`, opacity: 0.5 + (i % 4) * 0.13 }}>
                <span className="opacity-50">› </span>{p}
              </span>
            ))}
          </div>
        </div>
        {/* fundido arriba/abajo */}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(180deg, #05030a 0%, transparent 24%, transparent 76%, #05030a 100%)" }} />
        <span className="absolute right-2 top-1.5 font-mono text-xl font-bold" style={{ color: M, textShadow: `0 0 8px ${M}` }}>{m.number}</span>
      </div>
      <div className="mt-3 flex items-center gap-2"><Icon className="size-4" style={{ color: M }} /><span className="text-sm font-medium text-foreground/85">{m.label}</span></div>
    </article>
  )
}

/* #14 — CONTADOR MECÁNICO · ruedas de dígitos · hover: ruedan (translateY) */
function Counter({ m }: { m: Mat }) {
  const Icon = m.icon
  const digits = m.number.replace("+", "").padStart(3, "0").split("")
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-white/10 p-4" style={{ background: "linear-gradient(160deg, #052028, #0a0714)" }}>
      {DEV && <div className="mb-3 flex items-center"><span className="font-mono text-sm font-bold tracking-widest" style={{ color: C }}>{m.id}</span></div>}
      <div className="flex items-end gap-1.5">
        {digits.map((d, i) => (
          <span key={i} className="relative flex h-12 w-8 items-center justify-center overflow-hidden rounded-sm font-mono text-2xl font-bold text-white" style={{ background: "linear-gradient(180deg, #1a1b22 0%, #0a0b10 50%, #1a1b22 100%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}>
            <span className="block transition-transform duration-500 ease-out group-hover:-translate-y-7" style={{ color: C }}>{d}</span>
            <span className="absolute inset-x-0 top-1/2 h-px bg-black/60" />
          </span>
        ))}
        <span className="pb-1 text-2xl font-bold" style={{ color: C }}>+</span>
      </div>
      <div className="mt-auto flex items-center gap-2 pt-3"><Icon className="size-4" style={{ color: C }} /><span className="text-sm font-medium text-foreground/85">{m.label}</span></div>
    </article>
  )
}

/* #15 — POLAROID · inclinada · hover: se endereza y revela (brillo) */
function Polaroid({ m }: { m: Mat }) {
  return (
    <article className="group relative flex h-full items-center justify-center">
      <div className="w-full -rotate-3 rounded-sm p-2.5 pb-8 shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)] transition-transform duration-300 group-hover:rotate-0" style={{ background: "#f4f1f7" }}>
        <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-sm bg-[#0a0a0f]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/comfy.gif" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div aria-hidden className="absolute inset-0 bg-black/20 transition-opacity duration-500 group-hover:opacity-0" />
          {DEV && <span className="absolute left-2 top-2 font-mono text-xs font-bold text-white/90 drop-shadow">{m.id}</span>}
        </div>
        <div className="px-1 pt-2">
          <span className="font-display text-lg font-bold text-[#2a1430]">{m.number}</span>
          <span className="ml-1.5 text-xs text-[#2a1430]/70">{m.label}</span>
        </div>
      </div>
    </article>
  )
}

/* #16 — CHIP IC · pines laterales · hover: LEDs (píxeles) se encienden */
function Chip({ m }: { m: Mat }) {
  const Icon = m.icon
  return (
    <article className="group relative flex h-full flex-col justify-center px-5 py-6">
      {/* pines */}
      <div aria-hidden className="absolute inset-y-8 left-0 flex w-2 flex-col justify-around">{Array.from({ length: 6 }).map((_, i) => <span key={i} className="h-1 w-full rounded-r-sm bg-[#9a9da4]" />)}</div>
      <div aria-hidden className="absolute inset-y-8 right-0 flex w-2 flex-col justify-around">{Array.from({ length: 6 }).map((_, i) => <span key={i} className="h-1 w-full rounded-l-sm bg-[#9a9da4]" />)}</div>
      <div className="relative mx-2 flex flex-1 flex-col overflow-hidden rounded-md border border-white/10 p-4" style={{ background: "linear-gradient(160deg, #0e1015, #050609)" }}>
        <PixelHover color={`${C}66`} cols={8} rows={4} />
        <div className="relative mb-2 flex items-center justify-between">{DEV && <span className="font-mono text-sm font-bold tracking-widest" style={{ color: C }}>{m.id}</span>}<Icon className="size-4" style={{ color: C }} /></div>
        <span className="relative font-display text-3xl font-extrabold" style={{ color: C, textShadow: `0 0 12px ${C}66` }}>{m.number}</span>
        <span className="relative mt-1 text-sm font-medium text-foreground/80">{m.label}</span>
      </div>
    </article>
  )
}
