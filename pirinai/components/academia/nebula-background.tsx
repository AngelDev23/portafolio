/**
 * Fondo decorativo tipo "nebulosas" — varios radial gradients de color
 * suave, blur fuerte, opacity baja. Fixed full-viewport detrás del
 * contenido. Server component sin estado, no consume JS en cliente.
 *
 * Pensado para vistas de contenido largo (preset detail, blog post)
 * donde el `NeuralBackground` animado distrae. Las nebulosas dan
 * profundidad sin competir con la lectura.
 */
export function NebulaBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Cobalt — top-left, grande */}
      <div
        className="absolute -top-40 -left-40 size-[760px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at center, oklch(0.65 0.18 240 / 0.20), transparent 70%)",
        }}
      />
      {/* Violeta — center-right, medio */}
      <div
        className="absolute top-1/4 -right-48 size-[680px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at center, oklch(0.55 0.22 290 / 0.22), transparent 72%)",
        }}
      />
      {/* Magenta — bottom-left, suave */}
      <div
        className="absolute -bottom-48 left-1/5 size-[600px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at center, oklch(0.62 0.24 340 / 0.13), transparent 70%)",
        }}
      />
      {/* Cyan — middle, glow central */}
      <div
        className="absolute top-1/2 left-1/3 -translate-y-1/2 size-[520px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at center, oklch(0.70 0.15 200 / 0.10), transparent 70%)",
        }}
      />
      {/* Vignette suave para que las nebulosas no compitan con el contenido */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, oklch(0.12 0 0 / 0.55) 100%)",
        }}
      />
    </div>
  )
}
