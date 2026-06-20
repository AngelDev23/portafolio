"use client"

import { useEffect, useState } from "react"
import { DevLabel } from "@/components/dev-label"

type Tool = {
  name: string
  src: string
  color: string
  pad?: string
}

const LOGO_DIR = "/logos/academia"

const TOOLS: Tool[] = [
  { name: "ChatGPT",      src: `${LOGO_DIR}/chatgpt.svg`,     color: "#10A37F" },
  { name: "Claude",       src: `${LOGO_DIR}/claude.svg`,      color: "#D97757" },
  { name: "Gemini",       src: `${LOGO_DIR}/gemini.svg`,      color: "#4F8DF9" },
  { name: "Perplexity",   src: `${LOGO_DIR}/perplexity.svg`,  color: "#20808D" },
  { name: "Antigravity",  src: `${LOGO_DIR}/antigravity.svg`, color: "#3B82F6" },
  { name: "Runway",       src: `${LOGO_DIR}/runway.svg`,      color: "#111111", pad: "0" },
  { name: "HeyGen",       src: `${LOGO_DIR}/heygen.jpg`,      color: "#7559FF", pad: "0" },
  { name: "ElevenLabs",   src: `${LOGO_DIR}/elevenlabs.svg`,  color: "#111111" },
  { name: "ComfyUI",      src: `${LOGO_DIR}/comfyui.svg`,     color: "#111111" },
  { name: "OpenClaw",     src: `${LOGO_DIR}/openclaw.svg`,    color: "#FB7185" },
  { name: "Midjourney",   src: `${LOGO_DIR}/midjourney.png`,  color: "#0F0F0F", pad: "0" },
  { name: "Adobe Firefly",src: `${LOGO_DIR}/firefly.png`,     color: "#FA541C", pad: "0" },
  { name: "Suno",         src: `${LOGO_DIR}/suno.webp`,        color: "#FF3B6B", pad: "0" },
  { name: "Kling AI",     src: `${LOGO_DIR}/kling.png`,       color: "#0EA5E9", pad: "0" },
  { name: "Pika",         src: `${LOGO_DIR}/pika.png`,        color: "#F59E0B", pad: "0" },
  { name: "Leonardo AI",  src: `${LOGO_DIR}/leonardo.png`,    color: "#6366F1", pad: "0" },
  { name: "Descript",     src: `${LOGO_DIR}/descript.png`,    color: "#0EA5E9", pad: "0" },
  { name: "Luma AI",      src: `${LOGO_DIR}/luma.png`,        color: "#A855F7", pad: "0" },
  { name: "Higgsfield",   src: `${LOGO_DIR}/higgsfield.png`,  color: "#4F46E5", pad: "0" },
  { name: "Hailuo AI",    src: `${LOGO_DIR}/hailuo.png`,      color: "#1976D2", pad: "0" },
]

const HEADLINE = "Domina la IA antes que tu competencia"
const SUBTITLE = "Las herramientas que usan los que van por delante. Aprende a combinarlas para ganar la partida."

/** Titular partido carácter a carácter para la entrada cinética. */
function SplitHeadline({ text }: { text: string }) {
  const words = text.split(" ")
  let ci = 0
  return (
    <span aria-hidden className="kin-line">
      {words.map((word, wi) => (
        <span key={wi}>
          <span className="kin-word">
            {Array.from(word).map((ch, k) => {
              const delay = 220 + ci * 26
              ci++
              return (
                <span key={k} className="kin-char" style={{ ["--kc" as string]: `${delay}ms` }}>
                  {ch}
                </span>
              )
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  )
}

/** Subtítulo revelado palabra a palabra en cascada. */
function SplitSubtitle({ text, base }: { text: string; base: number }) {
  const words = text.split(" ")
  return (
    <span aria-hidden>
      {words.map((word, wi) => (
        <span key={wi} className="kin-word">
          <span className="kin-char" style={{ ["--kc" as string]: `${base + wi * 18}ms` }}>
            {word}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  )
}

export function OrbitalHero() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80)
    return () => clearTimeout(t)
  }, [])

  return (
    <section aria-label="Pirinai Academy" className="px-4 pt-24 sm:px-6 sm:pt-28 lg:px-10">
      <DevLabel name="OrbitalHero" />
      {/* PANEL ancla — bloque sólido. El Mac (vídeo) ancla a la izquierda;
          el titular cuelga del espacio negro a la derecha. */}
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/12 bg-[oklch(0.085_0.006_262)] shadow-[0_50px_120px_-50px_rgba(0,0,0,0.9)]">
        {/* Zona superior: Mac (vídeo en loop, sin audio) + titular */}
        <div className="relative">
          {/* Desktop/tablet: vídeo 16:9 — Mac a la izquierda, hueco para el titular */}
          <video
            className="hidden aspect-video w-full object-cover lg:block"
            autoPlay
            loop
            muted
            playsInline
            poster="/hero/mac-battle-poster.jpg"
            aria-hidden
          >
            <source src="/hero/mac-battle.mp4" type="video/mp4" />
          </video>

          {/* Móvil: vídeo vertical dedicado — Mac centrado llenando el marco */}
          <video
            className="block aspect-[3/4] w-full object-cover lg:hidden"
            autoPlay
            loop
            muted
            playsInline
            poster="/hero/mac-battle-mobile-poster.jpg"
            aria-hidden
          >
            <source src="/hero/mac-battle-mobile.mp4" type="video/mp4" />
          </video>

          {/* Degradado de legibilidad sobre el lado derecho (solo desktop) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-l from-[oklch(0.06_0.006_262)]/80 via-transparent to-transparent lg:block"
          />

          {/* Coordenadas flotantes — telemetría decorativa (solo desktop) */}
          <div aria-hidden className="pointer-events-none absolute left-5 top-5 hidden font-mono text-[10px] tracking-[0.2em] text-white/35 lg:block">
            <span className="ac-coord inline-block">38.7°N · 0.4°W</span>
          </div>
          <div aria-hidden className="pointer-events-none absolute bottom-5 left-5 hidden font-mono text-[10px] tracking-[0.2em] text-white/30 lg:block" style={{ animationDelay: "2s" }}>
            <span className="ac-coord inline-block" style={{ animationDelay: "2s" }}>SYS // PIRINAI.AI</span>
          </div>

          {/* Titular — banda inferior sobre el vídeo (teal monocromo) en móvil;
              anclado al espacio derecho en desktop */}
          <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06394a]/92 via-[#06394a]/55 to-transparent px-6 pb-7 pt-16 backdrop-blur-[2px] sm:px-8 lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:bg-none lg:px-0 lg:pb-0 lg:pr-12 lg:pt-0 lg:backdrop-blur-0 ${ready ? "kin-ready" : ""}`}>
            {/* Eyebrow live — cohorte activa */}
            <div
              className="mb-4 inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75 backdrop-blur-sm transition-all duration-700"
              style={{ opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(10px)" }}
            >
              <span className="ac-livedot relative inline-block size-1.5 rounded-full" style={{ background: "#34d399" }} />
              Cohorte 2026 · plazas limitadas
            </div>

            <h1 aria-label={HEADLINE} className="font-display relative max-w-md text-4xl font-bold leading-[1.05] text-foreground sm:text-5xl lg:text-6xl">
              <span className="block overflow-hidden pb-[0.12em]">
                <SplitHeadline text={HEADLINE} />
              </span>
              {/* Sheen de gradiente que recorre el titular en loop tras la entrada */}
              {ready && (
                <span
                  aria-hidden
                  className="kin-sheen pointer-events-none absolute inset-0 max-w-md pb-[0.12em] leading-[1.05]"
                  style={{ animation: "kin-sheen 5s linear 1.4s infinite" }}
                >
                  {HEADLINE}
                </span>
              )}
            </h1>

            <p className="mt-5 max-w-sm overflow-hidden text-base leading-relaxed text-foreground/65 sm:text-lg">
              <SplitSubtitle text={SUBTITLE} base={1100} />
            </p>
          </div>
        </div>

        {/* Stack — dentro del panel, anclado con hairline */}
        <div className="relative border-t border-white/10 bg-[oklch(0.075_0.006_262)]">
          <div className="py-7">
            <MarqueeRow tools={TOOLS} duration="120s" />
          </div>
        </div>
      </div>
    </section>
  )
}

function MarqueeRow({ tools, duration }: { tools: Tool[]; duration: string }) {
  // Duplicate so translateX(-50%) lands on a seamless loop.
  const doubled = [...tools, ...tools]
  return (
    <div className="orbit-marquee-mask w-full overflow-hidden">
      <div className="orbit-marquee py-3" style={{ animationDuration: duration }}>
        {doubled.map((tool, i) => (
          <div
            key={`${tool.name}-${i}`}
            className="shrink-0"
            style={{ marginRight: "clamp(14px, 2.4vw, 28px)" }}
            aria-hidden={i >= tools.length || undefined}
          >
            <LogoBadge tool={tool} />
          </div>
        ))}
      </div>
    </div>
  )
}

function LogoBadge({ tool }: { tool: Tool }) {
  const pad = tool.pad ?? "20%"
  return (
    <div
      title={tool.name}
      aria-label={tool.name}
      className="relative flex items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-black/5 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.5)]"
      style={{
        width: "clamp(56px, 7.5vw, 80px)",
        height: "clamp(56px, 7.5vw, 80px)",
        padding: pad,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={tool.src}
        alt={tool.name}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </div>
  )
}
