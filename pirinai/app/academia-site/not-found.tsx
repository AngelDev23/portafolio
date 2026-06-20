"use client"

import { NeuralBackground } from "@/components/academia/neural-background"
import { ScrollNebulae } from "@/components/academia/scroll-nebulae"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"
import Link from "next/link"
import { resolveAcademiaHomeHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"

export default function NotFound() {
  const pathname = useAcademiaPathname()
  const homeHref = resolveAcademiaHomeHref(pathname)

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <ScrollNebulae />
      <NeuralBackground />
      <div className="relative z-10">
        <Header />
        <div className="pt-24">
          <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
            {/* Número grande de fondo */}
            <div className="relative mb-6 select-none">
              <p className="font-mono text-[10rem] font-bold leading-none text-primary/10 tracking-tighter">
                404
              </p>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-primary/60"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary mb-3">
              Error 404
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4">
              Página no encontrada
            </h1>
            <p className="max-w-md text-muted-foreground leading-relaxed">
              Esta ruta no existe o ha sido movida. Si crees que es un error,
              escríbenos a{" "}
              <a
                href="mailto:academy@pirinai.com"
                className="text-primary underline-offset-4 hover:underline"
              >
                academy@pirinai.com
              </a>
              .
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={homeHref}
                className="rounded-full border border-primary/30 bg-primary/10 px-6 py-2.5 text-sm font-medium text-primary backdrop-blur-sm transition-all hover:bg-primary/15"
              >
                Volver al inicio
              </Link>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    </div>
  )
}
