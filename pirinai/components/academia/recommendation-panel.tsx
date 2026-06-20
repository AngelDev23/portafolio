"use client"

import Link from "next/link"
import { ArrowRight, X } from "lucide-react"
import { getAcademyCourseHref } from "@/lib/academy-url"

interface Recommendation {
  course: string
  specialization: string
  courseId: string
  specId: string
  href: string
}

const recommendations: Record<string, Recommendation> = {
  // Ads - Inmobiliaria
  "inmobiliaria": { course: "Ads y Contenido con IA", specialization: "Inmobiliaria", courseId: "ads", specId: "realestate", href: "/cursos/ads" },
  "arquitectura": { course: "Ads y Contenido con IA", specialization: "Inmobiliaria", courseId: "ads", specId: "realestate", href: "/cursos/ads" },
  "pisos": { course: "Ads y Contenido con IA", specialization: "Inmobiliaria", courseId: "ads", specId: "realestate", href: "/cursos/ads" },
  "propiedades": { course: "Ads y Contenido con IA", specialization: "Inmobiliaria", courseId: "ads", specId: "realestate", href: "/cursos/ads" },
  // Ads - Ecommerce
  "producto": { course: "Ads y Contenido con IA", specialization: "Ecommerce y producto", courseId: "ads", specId: "ecommerce", href: "/cursos/ads" },
  "ecommerce": { course: "Ads y Contenido con IA", specialization: "Ecommerce y producto", courseId: "ads", specId: "ecommerce", href: "/cursos/ads" },
  "ugc": { course: "Ads y Contenido con IA", specialization: "Ecommerce y producto", courseId: "ads", specId: "ecommerce", href: "/cursos/ads" },
  "anuncio": { course: "Ads y Contenido con IA", specialization: "Ecommerce y producto", courseId: "ads", specId: "ecommerce", href: "/cursos/ads" },
  "shopify": { course: "Ads y Contenido con IA", specialization: "Ecommerce y producto", courseId: "ads", specId: "ecommerce", href: "/cursos/ads" },
  // Ads - Avatares
  "avatar": { course: "Ads y Contenido con IA", specialization: "Avatares e influencers", courseId: "ads", specId: "avatars", href: "/cursos/ads" },
  "influencer": { course: "Ads y Contenido con IA", specialization: "Avatares e influencers", courseId: "ads", specId: "avatars", href: "/cursos/ads" },
  // Automations - Backoffice
  "factura": { course: "Automatizaciones con IA", specialization: "Admin y backoffice", courseId: "automations", specId: "backoffice", href: "/cursos/automatizaciones" },
  "automatizar": { course: "Automatizaciones con IA", specialization: "Admin y backoffice", courseId: "automations", specId: "backoffice", href: "/cursos/automatizaciones" },
  "admin": { course: "Automatizaciones con IA", specialization: "Admin y backoffice", courseId: "automations", specId: "backoffice", href: "/cursos/automatizaciones" },
  // Automations - Sales
  "soporte": { course: "Automatizaciones con IA", specialization: "Ventas y soporte", courseId: "automations", specId: "sales", href: "/cursos/automatizaciones" },
  "venta": { course: "Automatizaciones con IA", specialization: "Ventas y soporte", courseId: "automations", specId: "sales", href: "/cursos/automatizaciones" },
  "cliente": { course: "Automatizaciones con IA", specialization: "Ventas y soporte", courseId: "automations", specId: "sales", href: "/cursos/automatizaciones" },
  // Automations - Employees
  "empleado": { course: "Automatizaciones con IA", specialization: "Empleados digitales", courseId: "automations", specId: "employees", href: "/cursos/automatizaciones" },
  "virtual": { course: "Automatizaciones con IA", specialization: "Empleados digitales", courseId: "automations", specId: "employees", href: "/cursos/automatizaciones" },
  "sistema": { course: "Automatizaciones con IA", specialization: "Empleados digitales", courseId: "automations", specId: "employees", href: "/cursos/automatizaciones" },
  "bot": { course: "Automatizaciones con IA", specialization: "Empleados digitales", courseId: "automations", specId: "employees", href: "/cursos/automatizaciones" },
  // Apps - Websites
  "web": { course: "Apps, Webs y Tools con IA", specialization: "Webs de negocio", courseId: "apps", specId: "websites", href: "/cursos/apps" },
  "landing": { course: "Apps, Webs y Tools con IA", specialization: "Webs de negocio", courseId: "apps", specId: "websites", href: "/cursos/apps" },
  "negocio": { course: "Apps, Webs y Tools con IA", specialization: "Webs de negocio", courseId: "apps", specId: "websites", href: "/cursos/apps" },
  // Apps - Tools
  "dashboard": { course: "Apps, Webs y Tools con IA", specialization: "Herramientas internas", courseId: "apps", specId: "tools", href: "/cursos/apps" },
  "herramienta": { course: "Apps, Webs y Tools con IA", specialization: "Herramientas internas", courseId: "apps", specId: "tools", href: "/cursos/apps" },
  "interno": { course: "Apps, Webs y Tools con IA", specialization: "Herramientas internas", courseId: "apps", specId: "tools", href: "/cursos/apps" },
  // Apps - MVPs
  "app": { course: "Apps, Webs y Tools con IA", specialization: "MVPs y apps", courseId: "apps", specId: "mvps", href: "/cursos/apps" },
  "mvp": { course: "Apps, Webs y Tools con IA", specialization: "MVPs y apps", courseId: "apps", specId: "mvps", href: "/cursos/apps" },
  "saas": { course: "Apps, Webs y Tools con IA", specialization: "MVPs y apps", courseId: "apps", specId: "mvps", href: "/cursos/apps" },
  default: { course: "Apps, Webs y Tools con IA", specialization: "MVPs y apps", courseId: "apps", specId: "mvps", href: "/cursos/apps" },
}

function getRecommendation(query: string): Recommendation {
  const lowerQuery = query.toLowerCase()
  for (const [keyword, rec] of Object.entries(recommendations)) {
    if (keyword !== "default" && lowerQuery.includes(keyword)) {
      return rec
    }
  }
  return recommendations.default
}

interface RecommendationPanelProps {
  query: string
  onClose: () => void
}

export function RecommendationPanel({ query, onClose }: RecommendationPanelProps) {
  const recommendation = getRecommendation(query)

  return (
    <div className="w-full max-w-xl mx-auto animate-fade-in-up">
      <div className="relative rounded-2xl p-6 bg-foreground/5 backdrop-blur-xl border border-foreground/10 overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-foreground/10 transition-colors"
        >
          <X className="w-4 h-4 text-foreground/50" />
        </button>

        <div className="relative flex items-center justify-between gap-6">
          <div>
            <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full bg-primary/15 text-primary mb-2">
              {recommendation.specialization}
            </span>
            <h3 className="text-lg font-semibold text-foreground">
              {recommendation.course}
            </h3>
          </div>

          <Link
            href={getAcademyCourseHref(recommendation.href)}
            className="
              relative z-10
              flex items-center gap-2
              px-5 py-2.5
              rounded-full
              bg-gradient-to-r from-primary via-accent to-chart-2
              text-foreground
              text-sm font-medium
              transition-all
              duration-300
              hover:scale-105
              hover:shadow-lg
              hover:shadow-primary/30
            "
          >
            Ver curso
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
