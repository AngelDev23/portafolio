import { DevLabel } from "@/components/dev-label"

/**
 * Nebulosa continua de fondo — 4 blobs gigantes blureados con drift suave en
 * loop infinito. A diferencia de ScrollNebulae (que fade-in conforme scrolleas),
 * estos están siempre visibles y dan sensación de "aterrizar" el contenido.
 *
 * Mismos colores que el home (violet / cyan / magenta / blue) para coherencia
 * de marca. mix-blend-mode: screen para integrar bien sobre el bg oscuro.
 *
 * Es Server Component: las keyframes se inyectan via <style> y React 19
 * dedupea. Cero JS en el cliente para esto.
 */
export function FloatingNebulae({
  className = "",
  intensity = "medium",
}: {
  className?: string
  /** Cuánto opacity max tiene cada blob. medium = 0.45, low = 0.28, high = 0.6 */
  intensity?: "low" | "medium" | "high"
}) {
  const maxOpacity = intensity === "high" ? 0.6 : intensity === "low" ? 0.28 : 0.45

  return (
    <>
      <style>{`
        @keyframes pirinai-nebula-drift-a {
          0%   { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
          50%  { transform: translate(-50%, -50%) translate(120px, -80px) scale(1.15); }
          100% { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
        }
        @keyframes pirinai-nebula-drift-b {
          0%   { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
          50%  { transform: translate(-50%, -50%) translate(-150px, 90px) scale(0.88); }
          100% { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
        }
        @keyframes pirinai-nebula-drift-c {
          0%   { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
          50%  { transform: translate(-50%, -50%) translate(80px, 120px) scale(1.10); }
          100% { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
        }
        @keyframes pirinai-nebula-drift-d {
          0%   { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
          50%  { transform: translate(-50%, -50%) translate(-100px, -110px) scale(0.92); }
          100% { transform: translate(-50%, -50%) translate(0, 0) scale(1); }
        }
        /* Color shift sutil — hue-rotate de ±25deg sobre el blur base. Da
           sensación de "respiración" de color sin volverse rainbow. */
        @keyframes pirinai-nebula-hue {
          0%   { filter: blur(70px) hue-rotate(-15deg); }
          50%  { filter: blur(70px) hue-rotate(20deg); }
          100% { filter: blur(70px) hue-rotate(-15deg); }
        }
        @keyframes pirinai-nebula-hue-wide {
          0%   { filter: blur(80px) hue-rotate(-20deg); }
          50%  { filter: blur(80px) hue-rotate(25deg); }
          100% { filter: blur(80px) hue-rotate(-20deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .pirinai-nebula-blob { animation: none !important; }
        }
      `}</style>

      <div
        aria-hidden
        className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
        style={{ zIndex: 0 }}
      >
        {/* DevLabel — necesita su propio wrapper con pointer-events:auto
            porque el padre tiene pointer-events:none. Solo en preview/dev. */}
        <div className="pointer-events-auto">
          <DevLabel name="FloatingNebulae (fixed bg)" position="tl" />
        </div>

        {/* Violeta — top-left */}
        <div
          className="pirinai-nebula-blob absolute rounded-full"
          style={{
            left: "15%",
            top: "25%",
            width: "70vmax",
            height: "70vmax",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(139, 92, 246, 0.7) 0%, rgba(139, 92, 246, 0.32) 25%, rgba(139, 92, 246, 0.08) 50%, transparent 72%)",
            filter: "blur(70px)",
            opacity: maxOpacity,
            mixBlendMode: "screen",
            animation:
              "pirinai-nebula-drift-a 22s ease-in-out infinite, pirinai-nebula-hue 18s ease-in-out infinite",
            willChange: "transform",
          }}
        />

        {/* Cian — top-right */}
        <div
          className="pirinai-nebula-blob absolute rounded-full"
          style={{
            left: "82%",
            top: "30%",
            width: "62vmax",
            height: "62vmax",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(6, 182, 212, 0.7) 0%, rgba(6, 182, 212, 0.32) 25%, rgba(6, 182, 212, 0.08) 50%, transparent 72%)",
            filter: "blur(70px)",
            opacity: maxOpacity * 0.95,
            mixBlendMode: "screen",
            animation:
              "pirinai-nebula-drift-b 26s ease-in-out infinite, pirinai-nebula-hue 22s ease-in-out infinite",
            willChange: "transform",
          }}
        />

        {/* Magenta — bottom-left */}
        <div
          className="pirinai-nebula-blob absolute rounded-full"
          style={{
            left: "28%",
            top: "78%",
            width: "65vmax",
            height: "65vmax",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(236, 72, 153, 0.6) 0%, rgba(236, 72, 153, 0.28) 25%, rgba(236, 72, 153, 0.07) 50%, transparent 72%)",
            filter: "blur(80px)",
            opacity: maxOpacity * 0.85,
            mixBlendMode: "screen",
            animation:
              "pirinai-nebula-drift-c 30s ease-in-out infinite, pirinai-nebula-hue-wide 20s ease-in-out infinite",
            willChange: "transform",
          }}
        />

        {/* Azul profundo — bottom-right */}
        <div
          className="pirinai-nebula-blob absolute rounded-full"
          style={{
            left: "75%",
            top: "82%",
            width: "60vmax",
            height: "60vmax",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(59, 130, 246, 0.65) 0%, rgba(59, 130, 246, 0.3) 25%, rgba(59, 130, 246, 0.08) 50%, transparent 72%)",
            filter: "blur(70px)",
            opacity: maxOpacity * 0.9,
            mixBlendMode: "screen",
            animation:
              "pirinai-nebula-drift-d 25s ease-in-out infinite, pirinai-nebula-hue 19s ease-in-out infinite",
            willChange: "transform",
          }}
        />
      </div>
    </>
  )
}
