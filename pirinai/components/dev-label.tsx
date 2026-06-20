"use client"

import { useState } from "react"

interface DevLabelProps {
  /** Nombre del módulo. Es lo que se copia al portapapeles al hacer click. */
  name: string
  /** Posición dentro del contenedor padre (debe ser position: relative). */
  position?: "tl" | "tr" | "bl" | "br"
}

/**
 * Etiqueta visible SOLO en preview de Vercel y en desarrollo local —
 * nunca en producción. Click para copiar el nombre al portapapeles
 * y poder referenciar el módulo en una conversación.
 *
 * Requiere que el contenedor padre sea position: relative.
 */
export function DevLabel({ name, position = "tl" }: DevLabelProps) {
  const [copied, setCopied] = useState(false)

  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "production") return null

  const pos = {
    tl: "top-2 left-2",
    tr: "top-2 right-2",
    bl: "bottom-2 left-2",
    br: "bottom-2 right-2",
  }[position]

  const onCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    void navigator.clipboard.writeText(name)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={`Copiar nombre del módulo: ${name}`}
      title={`Click para copiar: ${name}`}
      className={`absolute ${pos} z-[60] inline-flex items-center gap-1.5 rounded-md border border-yellow-400/45 bg-yellow-400/10 px-2 py-1 font-mono text-[10px] font-semibold text-yellow-200/95 backdrop-blur-sm transition-all duration-200 hover:border-yellow-400/80 hover:bg-yellow-400/20 hover:text-yellow-100`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-yellow-400 shadow-[0_0_6px_rgba(250,204,21,0.9)]" />
      <span>{copied ? "✓ copiado" : name}</span>
    </button>
  )
}
