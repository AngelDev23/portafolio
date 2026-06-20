import type { Metadata } from "next"
import { getMarketingPageConfig } from "@/lib/academy-data"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { BreadcrumbJsonLd } from "@/lib/seo/jsonld"
import { AppsClient } from "./apps-client"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/cursos/apps",
    title: "Curso de Apps con IA — Vibe Coding y MVPs sin equipo · Pirinai Academy",
    description:
      "Construye apps reales con IA: Vibe Coding, herramientas de generación de código, MVPs en días. De la idea al deploy, con stacks productivos.",
  })
}

export default async function AppsPage() {
  const previewData = await getMarketingPageConfig("apps")
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Cursos", path: "/#courses" },
          { name: "Apps con IA", path: "/cursos/apps" },
        ]}
      />
      <AppsClient previewData={previewData} />
    </>
  )
}
