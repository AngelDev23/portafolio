"use client"

import { useEffect } from "react"
import Link from "next/link"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[global] unhandled error:", error)
  }, [error])

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-16 opacity-60 hover:opacity-100 transition-opacity">
        <div className="w-8 h-8 rounded-lg bg-foreground/10 border border-foreground/20 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-foreground">
            <path
              d="M12 2L2 7L12 12L22 7L12 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 17L12 22L22 17"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 12L12 17L22 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span className="text-foreground font-medium tracking-tight">Pirinai</span>
      </Link>

      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10">
        <svg
          className="size-8 text-destructive/60"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          />
        </svg>
      </div>

      <h1 className="text-2xl font-semibold text-foreground mb-3">Algo ha salido mal</h1>
      
      {/* Error details for debugging */}
      <div className="mb-6 max-w-lg w-full rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-left">
        <p className="text-xs font-semibold text-destructive/80 mb-2">Detalles del error:</p>
        <code className="block text-xs text-destructive/70 break-all whitespace-pre-wrap font-mono">
          {error.message || "Error desconocido"}
        </code>
        {error.digest && (
          <p className="mt-2 text-[10px] text-muted-foreground">
            ID: {error.digest}
          </p>
        )}
      </div>
      
      <p className="max-w-sm text-muted-foreground leading-relaxed mb-10">
        Puedes intentar recargar la página o contactarnos si el problema persiste.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={reset}
          className="cursor-pointer px-6 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Intentar de nuevo
        </button>
        <Link
          href="/"
          className="px-6 py-2.5 rounded-lg border border-border/50 bg-card/30 backdrop-blur-sm text-foreground/70 hover:text-foreground hover:border-border text-sm transition-all"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  )
}
