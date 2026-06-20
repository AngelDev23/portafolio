"use client"

import { useEffect } from "react"
import Link from "next/link"

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[dashboard] unhandled error:", error)
  }, [error])

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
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

      <h1 className="text-2xl font-semibold text-foreground mb-3">
        Error al cargar el panel
      </h1>
      <p className="max-w-sm text-muted-foreground leading-relaxed mb-10">
        No se pudo cargar tu panel de alumno. Prueba a recargar; si el problema
        continúa, escríbenos a{" "}
        <a
          href="mailto:academy@pirinai.com"
          className="underline underline-offset-4 hover:text-foreground transition-colors"
        >
          academy@pirinai.com
        </a>
        .
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={reset}
          className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Reintentar
        </button>
        <Link
          href="/"
          className="px-6 py-2.5 rounded-lg border border-border/50 bg-card/30 text-foreground/70 hover:text-foreground hover:border-border text-sm transition-all"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
