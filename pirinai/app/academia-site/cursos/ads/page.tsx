import type { Metadata } from "next"
import { getMarketingPageConfig } from "@/lib/academy-data"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { BreadcrumbJsonLd } from "@/lib/seo/jsonld"
import { AdsClient } from "./ads-client"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/cursos/ads",
    title: "Curso de Ads con IA — Inmobiliaria, ecommerce y avatares · Pirinai Academy",
    description:
      "Domina la creación de ads con IA: avatares de influencer, ecommerce y producto, y publicidad inmobiliaria. Workflows reales, herramientas curadas, sin humo.",
  })
}

export default async function AdsPage() {
  const previewData = await getMarketingPageConfig("ads")
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Cursos", path: "/#courses" },
          { name: "Ads con IA", path: "/cursos/ads" },
        ]}
      />
      <AdsClient previewData={previewData} />
    </>
  )
}
