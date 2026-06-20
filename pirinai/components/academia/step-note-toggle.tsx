"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"

/**
 * Conector vertical entre/antes de un paso + bubble con "?" que abre
 * una nota técnica tipo post-it LATERAL al click. La nota NO rompe el
 * flujo de los pasos — sale en `position: absolute` desde el wrapper.
 *
 * El contenido del post-it se renderiza siempre en el HTML inicial
 * (SSR del server component padre llega como `htmlContent` ya
 * pre-renderizado). Cuando cerrado, el aside vive en el DOM con
 * `visibility: hidden + opacity: 0`, NO `display: none`. Google
 * indexa el contenido igualmente — solo cambia la presentación
 * visual.
 *
 * Cierre: click en X, click fuera del wrapper, o tecla Escape.
 *
 * En mobile (<lg) el popover pasa a overlay fixed centered con
 * backdrop blur (manejado vía CSS responsive en globals.css).
 */
export function StepNoteToggle({
  stepOrder,
  isFirst,
  htmlContent,
  orientation = "vertical",
}: {
  stepOrder: number
  isFirst: boolean
  htmlContent: string
  /**
   * "vertical": conector entre/antes del card (líneas verticales + bubble).
   * "horizontal": flecha-con-? que va ENTRE el input y el output de un
   * step (líneas horizontales + bubble + punta de flecha). En mobile el
   * CSS lo vuelve a apilar vertical.
   */
  orientation?: "vertical" | "horizontal"
}) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (!wrapperRef.current) return
      if (!wrapperRef.current.contains(e.target as Node)) setOpen(false)
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    // pequeño defer para que el mismo click que abre no cierre.
    const t = setTimeout(() => {
      document.addEventListener("click", handleClick)
      document.addEventListener("keydown", handleKey)
    }, 0)
    return () => {
      clearTimeout(t)
      document.removeEventListener("click", handleClick)
      document.removeEventListener("keydown", handleKey)
    }
  }, [open])

  // Bloquear scroll del body cuando el popover está abierto en mobile
  // (donde se renderiza como modal). En desktop no hace falta.
  useEffect(() => {
    if (!open) return
    const isMobile = window.matchMedia("(max-width: 1023px)").matches
    if (!isMobile) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  const horizontal = orientation === "horizontal"

  return (
    <div
      ref={wrapperRef}
      className={`step-note step-note--${orientation} ${open ? "step-note--open" : ""}`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="step-note__trigger"
        aria-label={
          open
            ? `Cerrar nota técnica del paso ${stepOrder}`
            : `Ver nota técnica del paso ${stepOrder}`
        }
        aria-expanded={open}
      >
        {horizontal ? (
          <>
            <span className="step-note__line-h step-note__line-h--left" aria-hidden />
            <span className="step-note__bubble" aria-hidden>
              <span className="step-note__bubble-glyph">{open ? "−" : "?"}</span>
              <span className="step-note__bubble-label">
                Nota técnica · Paso {stepOrder}
              </span>
            </span>
            <span className="step-note__line-h step-note__line-h--right" aria-hidden />
          </>
        ) : (
          <>
            {!isFirst && (
              <span className="step-note__line step-note__line--top" aria-hidden />
            )}
            <span className="step-note__bubble" aria-hidden>
              <span className="step-note__bubble-glyph">{open ? "−" : "?"}</span>
              <span className="step-note__bubble-label">
                Nota técnica · Paso {stepOrder}
              </span>
            </span>
            <span className="step-note__line step-note__line--bottom" aria-hidden />
          </>
        )}
      </button>

      {/* Backdrop — visible solo en mobile, blocked en desktop por CSS */}
      <div
        className="step-note__backdrop"
        aria-hidden
        onClick={() => setOpen(false)}
      />

      <aside
        className="step-note__popover"
        role="dialog"
        aria-label={`Nota técnica del paso ${stepOrder}`}
        aria-hidden={!open}
      >
        <div className="step-note__paper">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="step-note__close"
            aria-label="Cerrar nota"
          >
            <X className="size-3.5" />
          </button>
          <div className="step-note__tape" aria-hidden />
          <div className="step-note__eyebrow">
            Nota técnica · Paso {stepOrder}
          </div>
          <h4 className="step-note__title">¿Qué hace este prompt?</h4>
          <div
            className="post-it-prose"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      </aside>
    </div>
  )
}
