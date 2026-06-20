"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Globe, Play, LayoutDashboard, Smartphone, Building, CheckCircle2 } from "lucide-react"
import { CourseBenefits } from "@/components/academia/course-benefits"
import { DepositModal } from "@/components/academia/deposit-modal"
import { DojoChallenge } from "@/components/academia/dojo-challenge"
import { FloatingCTA } from "@/components/academia/floating-cta"
import { getAcademyCoursesHref } from "@/lib/academy-url"
import type { CoursePreviewData } from "@/lib/academy-types"

const specializations = [
  {
    id: "websites",
    name: "Webs de negocio y landing pages",
    icon: Building,
    items: [
      "Webs corporativas",
      "Landing pages",
      "Páginas de captación",
      "Páginas de servicios",
      "Estructura orientada a conversión",
    ],
  },
  {
    id: "tools",
    name: "Herramientas internas y dashboards",
    icon: LayoutDashboard,
    items: [
      "Dashboards de equipo",
      "Utilidades internas",
      "Interfaces de reporting",
      "Herramientas admin",
      "Tools de negocio con IA",
    ],
  },
  {
    id: "mvps",
    name: "MVPs y apps simples",
    icon: Smartphone,
    items: [
      "Prototipos",
      "Apps simples",
      "Conceptos de startup",
      "Validación de producto",
      "Herramientas estilo SaaS ligero",
    ],
  },
]

interface AppsClientProps {
  previewData: CoursePreviewData | null
}

export function AppsClient({ previewData }: AppsClientProps) {
  const [showModal, setShowModal] = useState(false)
  const introVideoUrl = previewData?.intro_video_url ?? null

  return (
    <div className="px-4">
      <FloatingCTA onCTAClick={() => setShowModal(true)} />
      <DepositModal isOpen={showModal} onClose={() => setShowModal(false)} />

      {/* Back */}
      <div className="w-full max-w-4xl mx-auto mb-8">
        <Link
          href={getAcademyCoursesHref()}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a cursos
        </Link>
      </div>

      {/* Hero */}
      <div className="w-full max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-chart-2/15 mb-6">
          <Globe className="w-8 h-8 text-chart-2" />
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
          Crea Apps, Webs y Tools con IA
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Aprende a construir productos digitales, webs, herramientas internas y apps simples con un
          workflow de IA curado.
        </p>

        {/* Intro video */}
        {introVideoUrl ? (
          <div className="relative max-w-3xl mx-auto rounded-2xl overflow-hidden border border-foreground/10 bg-zinc-900 shadow-lg mb-16">
            <div className="relative aspect-video w-full">
              <video
                src={introVideoUrl}
                controls
                playsInline
                preload="metadata"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
        ) : (
          <div className="relative aspect-video max-w-3xl mx-auto rounded-2xl bg-foreground/5 border border-dashed border-foreground/15 overflow-hidden mb-16">
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-chart-2/15 border border-chart-2/20">
                <Play className="w-7 h-7 text-chart-2/70 ml-1" />
              </div>
              <p className="text-sm text-muted-foreground/60">Vídeo de introducción · próximamente</p>
            </div>
          </div>
        )}
      </div>

      {/* Specializations */}
      <section className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-2">Elige tu especialización</h2>
          <p className="text-sm text-muted-foreground">
            Solo sigues el camino relevante para tu negocio.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {specializations.map((spec, index) => {
            const Icon = spec.icon
            return (
              <div
                key={spec.id}
                className="group relative rounded-2xl p-6 bg-foreground/5 border border-foreground/5 transition-all duration-300 hover:border-chart-2/30 hover:bg-foreground/8 animate-fade-in-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-chart-2/15 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-chart-2" />
                  </div>
                  <h3 className="font-semibold text-foreground text-sm">{spec.name}</h3>
                </div>
                <div className="space-y-2">
                  {spec.items.map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 text-chart-2/60 mt-0.5 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <CourseBenefits />
      <DojoChallenge />

      {/* CTA */}
      <div id="course-cta" className="w-full max-w-xl mx-auto mt-16 text-center scroll-mt-32">
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-8 py-4 rounded-full bg-gradient-to-r from-primary via-accent to-chart-2 text-foreground font-medium text-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/30"
        >
          Empezar ahora
        </button>
        <p className="text-xs text-muted-foreground mt-4">
          No enseñamos todo. Enseñamos lo que vale la pena usar.
        </p>
      </div>
    </div>
  )
}
