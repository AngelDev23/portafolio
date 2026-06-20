import "server-only"

import type { Metadata } from "next"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import { getSeoOverride } from "./overrides"

const SITE_NAME = "Pirinai Academy"

export type AcademiaMetadataDefaults = {
  /**
   * Path canónico relativo al origen de academia (ej: "/cursos/ads",
   * "/", "/biblioteca/foo"). Usar exactamente el path que el agente SEO
   * usará en seo_overrides.page_path para que coincida.
   */
  path: string
  title: string
  description: string
  ogImage?: string
  /** Si true → robots: noindex,nofollow. Para páginas legales o admin. */
  noindex?: boolean
}

/**
 * Construye el Metadata de Next.js fusionando un default por página con
 * el override del agente SEO si existe. Pensado para llamarse desde
 * `generateMetadata` de cualquier server page de academia-site.
 *
 * Precedencia (campo a campo): override → default → undefined.
 *
 * Si la tabla seo_overrides no existe o falla la query, devuelve solo el
 * default — no rompe el render de la página.
 */
export async function buildAcademiaMetadata(
  defaults: AcademiaMetadataDefaults,
): Promise<Metadata> {
  const override = await getSeoOverride(defaults.path)
  const origin = getAcademiaPublicOrigin()
  const url = override?.canonical_url ?? `${origin}${defaults.path}`
  const title = override?.title ?? defaults.title
  const description = override?.description ?? defaults.description
  const ogImage = override?.og_image_url ?? defaults.ogImage

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: defaults.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "es_ES",
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  }
}
