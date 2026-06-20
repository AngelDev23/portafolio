import type { Metadata } from "next"
import { getMarketingPageConfig } from "@/lib/academy-data"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { BreadcrumbJsonLd } from "@/lib/seo/jsonld"
import { AutomatizacionesClient } from "./automatizaciones-client"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/cursos/automatizaciones",
    title: "Curso de Automatizaciones con IA — Workflows y agentes · Pirinai Academy",
    description:
      "Aprende a montar automatizaciones e integraciones con IA: n8n, agentes, MCPs, OpenClaw. Stacks reales para ahorrar horas a tu negocio sin código innecesario.",
  })
}

export default async function AutomatizacionesPage() {
  const previewData = await getMarketingPageConfig("automatizaciones")
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Cursos", path: "/#courses" },
          { name: "Automatizaciones con IA", path: "/cursos/automatizaciones" },
        ]}
      />
      <AutomatizacionesClient previewData={previewData} />
    </>
  )
}
