"use client"

import { useEffect } from "react"

/**
 * Encuentra todos los <pre class="mermaid"> que el server-side renderer dejó
 * como passthrough y los convierte a SVG via mermaid.js.
 *
 * Lazy-import: solo carga el bundle de mermaid (~700KB) si hay al menos un
 * bloque en la página. Si no hay ninguno, el componente no hace nada.
 *
 * Se monta una vez en /blog/[slug]/page.tsx. Idempotente: el atributo
 * data-rendered="true" evita re-renders.
 */
export function MermaidLoader() {
  useEffect(() => {
    const blocks = Array.from(
      document.querySelectorAll<HTMLPreElement>(
        "pre.mermaid:not([data-rendered])",
      ),
    )
    if (blocks.length === 0) return

    let cancelled = false

    ;(async () => {
      try {
        const { default: mermaid } = await import("mermaid")
        // Tema "neutral" combina con el paper claro de /blog/[slug]. Si vuelves
        // a fondo oscuro, cambia theme a "dark" y restaura los themeVariables
        // que estaban antes (ver commit 33f6d58).
        mermaid.initialize({
          startOnLoad: false,
          theme: "neutral",
          securityLevel: "loose",
          themeVariables: {
            background: "transparent",
            primaryColor: "oklch(0.94 0.01 75)",
            primaryTextColor: "oklch(0.18 0.02 260)",
            primaryBorderColor: "oklch(0.5 0.1 230)",
            lineColor: "oklch(0.4 0.05 260)",
            secondaryColor: "oklch(0.9 0.015 280)",
            tertiaryColor: "oklch(0.97 0.005 75)",
            fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
            fontSize: "14px",
          },
        })

        for (const [i, block] of blocks.entries()) {
          if (cancelled) return
          const source = block.textContent ?? ""
          if (!source.trim()) continue
          try {
            const id = `mermaid-${Date.now()}-${i}`
            const { svg } = await mermaid.render(id, source)
            if (cancelled) return
            block.innerHTML = svg
            block.setAttribute("data-rendered", "true")
          } catch (err) {
            // Diagrama inválido: dejamos el código fuente visible con un
            // pequeño error inline.
            block.setAttribute("data-rendered", "true")
            const errEl = document.createElement("div")
            errEl.style.cssText =
              "color: oklch(0.65 0.18 25); font-size: 12px; margin-bottom: 8px;"
            errEl.textContent = `Mermaid: ${
              err instanceof Error ? err.message : "render error"
            }`
            block.prepend(errEl)
          }
        }
      } catch {
        // Mermaid no se pudo cargar (offline, bloqueador). Dejamos los pre
        // como código fuente, no es ningún drama.
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return null
}
