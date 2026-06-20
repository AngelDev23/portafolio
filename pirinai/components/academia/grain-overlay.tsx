/**
 * Overlay de grano fino (film grain) — textura analógica sutil sobre el
 * fondo para romper el negro digital plano sin añadir color. Fixed
 * full-viewport, detrás del contenido (el contenedor padre debe envolver
 * el contenido en un wrapper con `relative z-10`).
 *
 * El ruido es un SVG feTurbulence embebido como data-URI (cero JS, cero
 * petición de red, cero imagen). Opacidad baja + mix-blend-overlay para
 * que la textura se integre tanto en zonas oscuras como claras.
 *
 * Server component sin estado.
 */
export function GrainOverlay() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        backgroundRepeat: "repeat",
        opacity: 0.07,
        mixBlendMode: "overlay",
      }}
    />
  )
}
