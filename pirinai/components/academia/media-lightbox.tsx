"use client"

import { useEffect, useState, type ReactNode } from "react"
import { X, ZoomIn } from "lucide-react"

/** Detecta si una URL apunta a un fichero de vídeo conocido. */
function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)
}

/**
 * Envuelve una miniatura (imagen o vídeo) y la hace clicable para verla
 * a tamaño grande en un overlay full-screen (lightbox).
 *
 * `children` es la miniatura tal cual la pinta el padre (server
 * component) — así la URL del media sigue estando en el HTML inicial y
 * Google la indexa. El overlay grande solo se monta al abrir.
 *
 * Cierre: click en el backdrop, botón X, o tecla Escape. Bloquea el
 * scroll del body mientras está abierto.
 */
export function MediaLightbox({
  src,
  alt,
  children,
  className,
  isVideo,
}: {
  src: string
  alt: string
  children: ReactNode
  /** Clases del botón-wrapper que envuelve la miniatura. */
  className?: string
  /**
   * Tipo de media resuelto por el padre (server, vía Content-Type). Las URLs de
   * blob no tienen extensión, así que el heurístico `isVideoUrl` no las detecta;
   * cuando el padre ya sabe el tipo, lo pasa aquí. Fallback: extensión.
   */
  isVideo?: boolean
}) {
  const [open, setOpen] = useState(false)
  const video = isVideo ?? isVideoUrl(src)

  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", handleKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handleKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
        aria-label={`Ampliar: ${alt}`}
      >
        {children}
        {/* Hint de zoom — aparece al hover sobre la miniatura. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-150 group-hover/zoom:bg-black/40 group-hover/zoom:opacity-100"
        >
          <ZoomIn className="size-5 text-white drop-shadow" />
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label="Cerrar"
          >
            <X className="size-5" />
          </button>

          <figure
            className="flex max-h-full max-w-full flex-col items-center gap-3"
            // No cerrar al clicar sobre el propio media.
            onClick={(e) => e.stopPropagation()}
          >
            {video ? (
              <video
                src={src}
                autoPlay
                loop
                playsInline
                controls
                className="max-h-[85vh] max-w-full rounded-2xl border border-white/15 shadow-2xl"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={src}
                alt={alt}
                className="max-h-[85vh] max-w-full rounded-2xl border border-white/15 object-contain shadow-2xl"
              />
            )}
            <figcaption className="text-center text-xs text-white/70">{alt}</figcaption>
          </figure>
        </div>
      )}
    </>
  )
}
