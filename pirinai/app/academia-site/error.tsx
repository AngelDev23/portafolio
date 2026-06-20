"use client"

import { NeuralBackground } from "@/components/academia/neural-background"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"
import { useEffect } from "react"

export default function AcademiaError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[academia-site] unhandled error:", error)
  }, [error])

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <NeuralBackground />
      <div className="relative z-10">
        <Header />
        <div className="pt-24">
          <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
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

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-destructive/70 mb-3">
              Error inesperado
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4">
              Algo ha salido mal
            </h1>
            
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
            
            <p className="max-w-md text-muted-foreground leading-relaxed mb-10">
              Puedes intentar recargar la página o volver al inicio. Si el problema persiste, escríbenos a{" "}
              <a
                href="mailto:academy@pirinai.com"
                className="text-primary underline-offset-4 hover:underline"
              >
                academy@pirinai.com
              </a>{" "}
              con el mensaje de error de arriba.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={reset}
                className="cursor-pointer rounded-full border border-primary/30 bg-primary/10 px-6 py-2.5 text-sm font-medium text-primary backdrop-blur-sm transition-all hover:bg-primary/15"
              >
                Intentar de nuevo
              </button>
              <a
                href="/"
                className="rounded-full border border-foreground/10 bg-foreground/5 px-6 py-2.5 text-sm text-foreground/80 backdrop-blur-sm transition-all hover:border-foreground/20 hover:bg-foreground/10 hover:text-foreground"
              >
                Volver al inicio
              </a>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    </div>
  )
}
