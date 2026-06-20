"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { Lock, Sparkles, Zap } from "lucide-react"
import { joinWaitlist, type WaitlistState } from "@/app/academia-site/actions"
import { DevLabel } from "@/components/dev-label"

const initial: WaitlistState = { ok: false, message: "" }

/**
 * Paywall con feather largo arriba + bg nebulosa animada.
 *
 * Estrategia:
 *  - El Root entra en el .blog-paper (-260px marginTop). Esto da espacio
 *    para que el feather del bg (gradient de alpha) tenga sitio donde
 *    dissipar el blur sin cortar en seco.
 *  - El mask del bg es un gradient vertical con 6 paradas → feather largo
 *    (40% de la altura del Root, dentro del overlap con el paper).
 *  - El COLOR del bg es amorfo: nebulosas radiales solapadas, NO hay
 *    linear-gradient como color. Solid base color en el fondo (#040312)
 *    garantiza opacidad 100% en la parte inferior.
 *  - El bg layer tiene animation hue-rotate + drift (translate + scale
 *    suave) → cambio de color y ligero movimiento. Loop infinito.
 *  - El locked content se entrevé a través del feather; queda oculto donde
 *    el mask llega a black (~42%).
 */
export function BlogPaywall({
  postSlug,
  lockedHtml,
}: {
  postSlug: string
  lockedHtml: string
}) {
  const [state, formAction, pending] = useActionState(joinWaitlist, initial)

  // Scroll-triggered entry animation. Cuando el paywall.Root entra en el
  // viewport, marcamos data-animated="true" → CSS dispara las animations
  // de bg (fade-in) y card (rise from below + fade-in) con un delay.
  const [animated, setAnimated] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!rootRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimated(true)
          obs.disconnect()
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -80px 0px" },
    )
    obs.observe(rootRef.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={rootRef}
      data-animated={animated ? "true" : "false"}
      className="paywall-locked relative"
      style={{
        marginLeft: "calc(50% - 50vw)",
        marginRight: "calc(50% - 50vw)",
        width: "100vw",
        // El Root ENTRA en el .blog-paper -260px para dar espacio al feather.
        // El bg de la nebulosa empieza transparente aquí arriba, dentro del
        // paper, y va opaca conforme baja. Así el blur no se corta en seco.
        // NOTA: NO usamos `isolate` porque crea un nuevo stacking context
        // que bloquea backdrop-filter de ver el .blog-prose por debajo.
        marginTop: "-260px",
      }}
    >
      <DevLabel name="BlogPaywall.Root" position="tl" />

      {/* Keyframes para el bg animado — hue shift + drift suave.
          Inline via <style> para evitar tocar globals. */}
      <style>{`
        @keyframes pirinai-paywall-hue {
          0%, 100% { filter: hue-rotate(-14deg) saturate(1.05); }
          50%      { filter: hue-rotate(18deg) saturate(1.15); }
        }
        @keyframes pirinai-paywall-drift {
          0%, 100% { transform: translate(0, 0) scale(1.03); }
          33%      { transform: translate(14px, -8px) scale(1.06); }
          66%      { transform: translate(-12px, 10px) scale(1.04); }
        }
        /* Estrellas animadas — twinkle (opacity + scale) + drift suave */
        @keyframes pirinai-star-twinkle-a {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50%      { opacity: 1;    transform: scale(1.4); }
        }
        @keyframes pirinai-star-twinkle-b {
          0%, 100% { opacity: 0.55; transform: scale(1); }
          50%      { opacity: 0.95; transform: scale(1.25); }
        }
        @keyframes pirinai-star-drift-x {
          0%, 100% { translate: 0 0; }
          50%      { translate: 12px 6px; }
        }
        @keyframes pirinai-star-drift-y {
          0%, 100% { translate: 0 0; }
          50%      { translate: -10px -8px; }
        }
        /* Nebulosas internas de la card — drift + scale suave */
        @keyframes pirinai-card-neb-a {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%      { transform: translate(20px, 15px) scale(1.1); }
        }
        @keyframes pirinai-card-neb-b {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%      { transform: translate(-25px, -10px) scale(0.92); }
        }
        @keyframes pirinai-card-neb-c {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%      { transform: translate(15px, -18px) scale(1.05); }
        }
        /* Scroll-triggered entries */
        @keyframes pirinai-paywall-bg-rise {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pirinai-paywall-card-rise {
          from { opacity: 0; transform: translateY(80px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        /* Estado inicial: invisibles hasta que entran en viewport */
        [data-animated="false"] .pirinai-paywall-scroll-bg,
        [data-animated="false"] .pirinai-paywall-scroll-card { opacity: 0; }
        [data-animated="true"]  .pirinai-paywall-scroll-bg {
          animation: pirinai-paywall-bg-rise 1.1s cubic-bezier(0.16,1,0.3,1) both;
        }
        [data-animated="true"]  .pirinai-paywall-scroll-card {
          animation: pirinai-paywall-card-rise 1.2s cubic-bezier(0.16,1,0.3,1) 0.45s both;
        }
        @media (prefers-reduced-motion: reduce) {
          .pirinai-paywall-bg,
          .pirinai-paywall-star,
          .pirinai-card-neb,
          .pirinai-paywall-scroll-bg,
          .pirinai-paywall-scroll-card { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── CAPA 1: Locked content REAL extendido por toda la zona del Root.
            Se entrevé donde el bg está en su zona transparente (feather top),
            se difumina y desaparece donde el bg se hace opaco. */}
      <div
        aria-hidden
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      >
        <div
          className="locked-prose-backdrop"
          style={{ filter: "blur(6px)" }}
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: lockedHtml }}
        />
      </div>

      {/* ── CAPA 2: BG nebulosa única, animada, con FEATHER top largo.
            - Outer div tiene el mask vertical (controla alpha): transparent
              en el solape con el paper, va engrosando hasta black sólido en
              ~40% (que cae ya dentro del paywall real). El feather es largo
              (40% de la altura del Root) para que el blur tenga espacio
              hasta dejar de tener pixeles.
            - Inner div tiene el COLOR: nebulosas radiales + solid base.
              NO hay linear-gradient en el color → la nebulosa es amorfa
              (formada por overlapping radials, no por bandas).
              animation hue + drift = cambio de color + ligero movimiento. */}
      {/* ── CAPA 1.5: Backdrop blur PROGRESIVO sobre el grace text behind.
            Esta capa ESTÁ SEPARADA del bg porque necesita un mask DISTINTO:
            el bg fade-in (transparent top → opaque) ocultaría el blur en
            el top, justo donde el grace text vive. Esta capa tiene mask
            que sube de bajo alpha (poco blur visible) a alto alpha (blur
            total) → blur progresivo sobre lo que pasa por debajo. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.35) 18%, rgba(0,0,0,0.70) 32%, black 48%, black 100%)",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.35) 18%, rgba(0,0,0,0.70) 32%, black 48%, black 100%)",
          backdropFilter: "blur(10px) saturate(1.1)",
          WebkitBackdropFilter: "blur(10px) saturate(1.1)",
        }}
      />

      <div
        aria-hidden
        className="pirinai-paywall-scroll-bg pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          // CURVA NO LINEAL: 0→0.3 en alpha tarda mucho (0-50% del Y),
          // 0.3→0.8 tarda mucho menos (50-72% del Y), y 0.8→1 al final.
          // Resultado: el bg entra MUY suave al principio, después acelera.
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.05) 18%, rgba(0,0,0,0.15) 32%, rgba(0,0,0,0.30) 50%, rgba(0,0,0,0.50) 60%, rgba(0,0,0,0.80) 72%, rgba(0,0,0,0.94) 88%, black 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.05) 18%, rgba(0,0,0,0.15) 32%, rgba(0,0,0,0.30) 50%, rgba(0,0,0,0.50) 60%, rgba(0,0,0,0.80) 72%, rgba(0,0,0,0.94) 88%, black 100%)",
        }}
      >
        <div
          className="pirinai-paywall-bg absolute"
          style={{
            // El bg layer ocupa 4× la altura del Root. Sigue anclado a top:0
            // y se extiende hasta 400% → el outer (overflow:hidden + mask)
            // recorta a inset-0 visible, pero los radial-gradients tienen
            // 4× espacio para distribuirse → nebulosas mucho más grandes.
            top: 0,
            left: 0,
            right: 0,
            height: "400%",
            // SOLID base color → garantiza opacidad 100% en el fondo.
            backgroundColor: "rgb(4, 3, 18)",
            // Nebulosas amorfas — 7 radial-gradients de colores y tamaños
            // variados. Se solapan creando una textura nebulosa sin bandas.
            backgroundImage: [
              "radial-gradient(ellipse 55% 45% at 12% 22%, oklch(0.62 0.27 285 / 0.7), transparent 65%)",
              "radial-gradient(ellipse 50% 40% at 88% 28%, oklch(0.72 0.22 200 / 0.7), transparent 65%)",
              "radial-gradient(ellipse 48% 42% at 35% 48%, oklch(0.58 0.28 320 / 0.6), transparent 65%)",
              "radial-gradient(ellipse 52% 45% at 78% 60%, oklch(0.65 0.25 250 / 0.65), transparent 65%)",
              "radial-gradient(ellipse 60% 50% at 22% 78%, oklch(0.6 0.27 285 / 0.7), transparent 65%)",
              "radial-gradient(ellipse 55% 45% at 80% 88%, oklch(0.55 0.3 320 / 0.7), transparent 65%)",
              "radial-gradient(ellipse 70% 30% at 50% 95%, oklch(0.48 0.26 270 / 0.55), transparent 70%)",
            ].join(", "),
            animation:
              "pirinai-paywall-hue 24s ease-in-out infinite, pirinai-paywall-drift 32s ease-in-out infinite",
            // El drift hace scale 1.03-1.06 → necesita transform-origin
            // centrado y overflow hidden en el outer para que no se vea
            // border.
            transformOrigin: "center center",
          }}
        >
          {/* DevLabel para señalar este elemento. position="bl" para que
              caiga en la zona inferior del Root, donde el mask es 100%
              opaco y la etiqueta es plenamente visible. */}
          <DevLabel name="BlogPaywall.Bg (pirinai-paywall-bg)" position="bl" />

          {/* Estrellas — distribuidas sobre el bg (que mide 400% de altura).
              Cada una con su propia animación de twinkle + drift en bucles
              de 4-9s con delays variados → conjunto orgánico no
              sincronizado. */}
          {PAYWALL_STARS.map((star, i) => (
            <span
              key={i}
              aria-hidden
              className="pirinai-paywall-star pointer-events-none absolute rounded-full"
              style={{
                top: star.top,
                left: star.left,
                width: star.size,
                height: star.size,
                background: star.color,
                boxShadow: `0 0 ${star.glow} ${star.color}`,
                animation: `${star.twinkle} ${star.twinkleDur} ease-in-out ${star.delay} infinite, ${star.drift} ${star.driftDur} ease-in-out ${star.delay} infinite`,
              }}
            />
          ))}
        </div>
      </div>

      {/* ── CAPA 3: Stage UI — fija el alto natural del Root con su padding.
            pt grande para que la UI quede en la zona donde el bg ya es 100%
            opaco (después del 42% del feather). El locked text se entrevé
            antes de llegar a la UI. */}
      <div className="relative flex flex-col items-center px-4 pt-[28rem] pb-16 sm:px-6 sm:pb-20">
        <DevLabel name="BlogPaywall.Stage" position="tr" />

        <div className="relative w-full max-w-2xl text-center">
          {/* Lock — centrado solo arriba */}
          <div className="relative mx-auto mb-6 flex size-16 items-center justify-center">
            <DevLabel name="BlogPaywall.Lock" position="tr" />
            <span
              aria-hidden
              className="absolute inset-0 animate-ping rounded-full bg-cyan-400/30 [animation-duration:3s]"
            />
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400/40 via-violet-400/30 to-fuchsia-400/40 blur-xl"
            />
            <div className="relative flex size-14 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-white/15 to-white/[0.02] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_0_50px_-5px_rgba(99,102,241,0.8)]">
              <Lock className="size-6 text-white drop-shadow-[0_0_8px_rgba(165,180,252,0.8)]" />
            </div>
          </div>

          {/* Card flotante con PROFUNDIDAD REAL — sin ring, sin border.
              La separación viene de:
              • Bg mucho más opaco (~0.85) con gradient vertical: MÁS
                CLARO arriba (luz cayendo) → MÁS OSCURO abajo (sombra).
                El ojo lee esto como volumen 3D, no como capa plana.
              • Tinte azul-violeta galáctico, presente pero no chillón.
              • backdrop-blur-2xl: frosted glass detrás.
              • Shadow stack profunda: 80px ground + 30px close +
                ambient cyan glow + inset top white + inset bottom black.
              • Highlight overlay curvo en el top (capa absolute) que
                simula reflejo en superficie 3D — refuerza el volumen. */}
          <div className="pirinai-paywall-scroll-card relative mx-auto max-w-lg overflow-hidden rounded-2xl p-6 backdrop-blur-2xl shadow-[0_80px_120px_-30px_rgba(0,0,0,0.75),0_30px_50px_-15px_rgba(0,0,0,0.5),0_0_140px_-20px_rgba(56,189,248,0.4),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(0,0,0,0.35)] sm:p-8"
            style={{
              background:
                "linear-gradient(to bottom, rgba(40,52,108,0.86) 0%, rgba(28,38,86,0.84) 35%, rgba(20,28,65,0.85) 65%, rgba(14,20,48,0.87) 100%)",
            }}
          >
            <DevLabel name="BlogPaywall.Card" position="tr" />

            {/* Highlight curvo en el top — simula luz cayendo en una
                superficie redondeada. aria-hidden, sobre las nebulosas
                pero detrás del wrapper de contenido (orden DOM). */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-24 rounded-t-2xl"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.04) 40%, transparent 100%)",
              }}
            />

            {/* Nebulosas animadas dentro de la card. overflow-hidden en el
                padre las clipea a los bordes redondeados. */}
            <span
              aria-hidden
              className="pirinai-card-neb pointer-events-none absolute rounded-full blur-3xl"
              style={{
                top: "-30%",
                left: "-15%",
                width: "70%",
                height: "120%",
                background:
                  "radial-gradient(ellipse, oklch(0.7 0.22 215 / 0.5), transparent 70%)",
                animation: "pirinai-card-neb-a 14s ease-in-out infinite",
              }}
            />
            <span
              aria-hidden
              className="pirinai-card-neb pointer-events-none absolute rounded-full blur-3xl"
              style={{
                top: "20%",
                right: "-20%",
                width: "65%",
                height: "100%",
                background:
                  "radial-gradient(ellipse, oklch(0.62 0.25 270 / 0.55), transparent 70%)",
                animation: "pirinai-card-neb-b 18s ease-in-out infinite",
              }}
            />
            <span
              aria-hidden
              className="pirinai-card-neb pointer-events-none absolute rounded-full blur-3xl"
              style={{
                bottom: "-30%",
                left: "30%",
                width: "60%",
                height: "90%",
                background:
                  "radial-gradient(ellipse, oklch(0.6 0.27 285 / 0.5), transparent 70%)",
                animation: "pirinai-card-neb-c 16s ease-in-out infinite",
              }}
            />

            {/* Wrapper relative del contenido — fuerza stacking sobre las
                nebulosas absolute de arriba (los positioned siblings paintan
                en document order). */}
            <div className="relative">

            {/* Premium badge — dentro de la card */}
            <div className="relative mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-gradient-to-r from-amber-500/25 via-amber-400/20 to-yellow-300/25 px-3 py-1 backdrop-blur-md">
              <DevLabel name="BlogPaywall.PremiumBadge" position="tr" />
              <Sparkles className="size-3 text-amber-200" />
              <span className="text-[10px] font-black uppercase tracking-[0.28em] text-amber-100">
                Premium
              </span>
            </div>

            <h2 className="relative text-balance text-2xl font-black tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] sm:text-3xl">
              <DevLabel name="BlogPaywall.Title" position="tr" />
              El resto es para{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                suscriptores
              </span>
              .
            </h2>

            <p className="mt-3 text-sm text-white/75 drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)] sm:text-[15px]">
              Desbloquea el artículo completo, el archivo histórico y todas las
              news que publiquemos.
            </p>

            <div className="relative mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
              <DevLabel name="BlogPaywall.ValueProps" position="tr" />
              <span className="text-white/65">
                <strong className="text-white/90">80€/mes</strong> solo blog
              </span>
              <span className="text-white/35">·</span>
              <span className="inline-flex items-center gap-1 text-cyan-200">
                <Zap className="size-3" />
                <strong className="text-cyan-100">Gratis</strong> con lifetime
              </span>
            </div>

          <form
            action={formAction}
            className="relative mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row"
          >
            <DevLabel name="BlogPaywall.Form" position="tr" />
            <input type="hidden" name="source" value={`blog_subscription:${postSlug}`} />
            <label htmlFor="blog-paywall-email" className="sr-only">
              Email
            </label>
            <input
              id="blog-paywall-email"
              type="email"
              name="email"
              required
              placeholder="tu@email.com"
              autoComplete="email"
              className="flex-1 rounded-xl border border-white/20 bg-white/[0.08] px-4 py-3 text-sm text-white placeholder:text-white/40 backdrop-blur-md focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
            <button
              type="submit"
              disabled={pending}
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400 px-5 py-3 text-sm font-bold text-[#0a0f1f] shadow-[0_0_30px_-5px_rgba(165,180,252,0.6)] transition-all hover:shadow-[0_0_50px_-2px_rgba(165,180,252,1)] disabled:opacity-50"
            >
              <span
                aria-hidden
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <Sparkles className="relative size-4" />
              <span className="relative whitespace-nowrap">
                {pending ? "Apuntándote…" : "Quiero acceso"}
              </span>
            </button>
          </form>

          {state.message && (
            <p
              className={`mt-3 text-xs ${
                state.ok ? "text-emerald-300" : "text-rose-300"
              }`}
              role="status"
            >
              {state.message}
            </p>
          )}

            <p className="mt-4 text-[11px] text-white/50">
              Pre-launch · te avisamos en cuanto abramos · sin compromiso
            </p>
            </div>{/* end content wrapper relative */}
          </div>{/* end .Card */}
        </div>{/* end max-w-2xl text-center */}
      </div>{/* end Stage */}
    </div>
  )
}

// Estrellas distribuidas en el .pirinai-paywall-bg (que mide 400% de altura).
// 24 estrellas con colores, tamaños y animaciones variadas — twinkle + drift.
const PAYWALL_STARS = [
  { top: "4%",  left: "8%",  size: "2px",   color: "rgba(255,255,255,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "5s",  drift: "pirinai-star-drift-x", driftDur: "12s", delay: "0s" },
  { top: "7%",  left: "72%", size: "1.5px", color: "rgba(165,180,252,0.9)",  glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "6s",  drift: "pirinai-star-drift-y", driftDur: "14s", delay: "0.5s" },
  { top: "11%", left: "34%", size: "2.5px", color: "rgba(255,255,255,1)",    glow: "5px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "4s",  drift: "pirinai-star-drift-x", driftDur: "16s", delay: "1s" },
  { top: "14%", left: "88%", size: "1.5px", color: "rgba(196,181,253,0.85)", glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "7s",  drift: "pirinai-star-drift-y", driftDur: "13s", delay: "1.5s" },
  { top: "18%", left: "20%", size: "2px",   color: "rgba(125,211,252,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "5s",  drift: "pirinai-star-drift-x", driftDur: "11s", delay: "2s" },
  { top: "22%", left: "55%", size: "1.5px", color: "rgba(255,255,255,0.8)",  glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "8s",  drift: "pirinai-star-drift-y", driftDur: "15s", delay: "0.3s" },
  { top: "27%", left: "10%", size: "2px",   color: "rgba(216,180,254,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "6s",  drift: "pirinai-star-drift-x", driftDur: "13s", delay: "0.8s" },
  { top: "31%", left: "82%", size: "2px",   color: "rgba(255,255,255,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "5s",  drift: "pirinai-star-drift-y", driftDur: "14s", delay: "1.2s" },
  { top: "35%", left: "45%", size: "2.5px", color: "rgba(165,180,252,1)",    glow: "5px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "4s",  drift: "pirinai-star-drift-x", driftDur: "12s", delay: "0.6s" },
  { top: "40%", left: "16%", size: "1.5px", color: "rgba(125,211,252,0.85)", glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "7s",  drift: "pirinai-star-drift-y", driftDur: "16s", delay: "1.4s" },
  { top: "44%", left: "68%", size: "2px",   color: "rgba(255,255,255,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "5s",  drift: "pirinai-star-drift-x", driftDur: "13s", delay: "2.1s" },
  { top: "48%", left: "92%", size: "1.5px", color: "rgba(196,181,253,0.85)", glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "6s",  drift: "pirinai-star-drift-y", driftDur: "15s", delay: "0.4s" },
  { top: "53%", left: "28%", size: "2px",   color: "rgba(255,255,255,1)",    glow: "5px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "4s",  drift: "pirinai-star-drift-x", driftDur: "14s", delay: "1.8s" },
  { top: "58%", left: "62%", size: "2px",   color: "rgba(165,180,252,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "5s",  drift: "pirinai-star-drift-y", driftDur: "12s", delay: "0.7s" },
  { top: "63%", left: "5%",  size: "1.5px", color: "rgba(216,180,254,0.85)", glow: "3px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "8s",  drift: "pirinai-star-drift-x", driftDur: "11s", delay: "1.3s" },
  { top: "68%", left: "78%", size: "2.5px", color: "rgba(125,211,252,1)",    glow: "5px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "4s",  drift: "pirinai-star-drift-y", driftDur: "15s", delay: "0.2s" },
  { top: "72%", left: "38%", size: "2px",   color: "rgba(255,255,255,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "6s",  drift: "pirinai-star-drift-x", driftDur: "13s", delay: "2.4s" },
  { top: "76%", left: "88%", size: "1.5px", color: "rgba(196,181,253,0.9)",  glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "7s",  drift: "pirinai-star-drift-y", driftDur: "14s", delay: "0.9s" },
  { top: "80%", left: "18%", size: "2px",   color: "rgba(255,255,255,1)",    glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "5s",  drift: "pirinai-star-drift-x", driftDur: "12s", delay: "1.6s" },
  { top: "84%", left: "52%", size: "2.5px", color: "rgba(165,180,252,0.95)", glow: "5px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "4s",  drift: "pirinai-star-drift-y", driftDur: "16s", delay: "0.1s" },
  { top: "88%", left: "75%", size: "2px",   color: "rgba(216,180,254,0.9)",  glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "6s",  drift: "pirinai-star-drift-x", driftDur: "13s", delay: "2.7s" },
  { top: "91%", left: "12%", size: "1.5px", color: "rgba(125,211,252,0.85)", glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "8s",  drift: "pirinai-star-drift-y", driftDur: "11s", delay: "1s" },
  { top: "94%", left: "42%", size: "2px",   color: "rgba(255,255,255,0.95)", glow: "4px", twinkle: "pirinai-star-twinkle-a", twinkleDur: "5s",  drift: "pirinai-star-drift-x", driftDur: "15s", delay: "0.4s" },
  { top: "97%", left: "85%", size: "1.5px", color: "rgba(196,181,253,0.85)", glow: "3px", twinkle: "pirinai-star-twinkle-b", twinkleDur: "7s",  drift: "pirinai-star-drift-y", driftDur: "12s", delay: "1.7s" },
]

