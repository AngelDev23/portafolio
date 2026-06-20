import "server-only"

import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import { getSeoOverride } from "./overrides"

const ORG_NAME = "Pirinai Academy"
const ORG_LEGAL_NAME = "Pirinai Academy S.L."
const ORG_LOGO = "/icon.svg"
const ORG_SAME_AS: string[] = [
  // Añadir cuando estén verificadas (LinkedIn, X, GitHub corporativo, YouTube, etc.):
  // "https://www.linkedin.com/company/pirinai",
  // "https://x.com/pirinai",
]
const ORG_CONTACT_EMAIL = "academy@pirinai.com"
const SITE_LOCALE = "es-ES"

/**
 * Serializa de forma segura un objeto a JSON-LD evitando inyección de
 * `</script>` si algún campo de BD trae HTML raro. Spec recomendada por
 * Google.
 */
function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

function script(json: unknown, id?: string) {
  return (
    <script
      type="application/ld+json"
      id={id}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: safeJsonLd(json) }}
    />
  )
}

/* ─── Componentes ──────────────────────────────────────────────────────── */

/**
 * Organization JSON-LD — pensado para el root layout de academia. Aparece
 * en todas las páginas y alimenta el Knowledge Panel + favicon en SERP.
 */
export function OrganizationJsonLd() {
  const origin = getAcademiaPublicOrigin()
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: ORG_NAME,
    legalName: ORG_LEGAL_NAME,
    url: origin,
    logo: {
      "@type": "ImageObject",
      url: `${origin}${ORG_LOGO}`,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: ORG_CONTACT_EMAIL,
      areaServed: "ES",
      availableLanguage: ["es"],
    },
    ...(ORG_SAME_AS.length > 0 ? { sameAs: ORG_SAME_AS } : {}),
  }
  return script(data, "ld-organization")
}

/**
 * WebSite JSON-LD — describe el sitio. Si en el futuro implementamos una
 * página /buscar?q={query}, podemos añadir SearchAction y Google nos da
 * el sitelinks search box.
 */
export function WebSiteJsonLd() {
  const origin = getAcademiaPublicOrigin()
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: ORG_NAME,
    url: origin,
    inLanguage: SITE_LOCALE,
    publisher: { "@id": `${origin}/#organization` },
  }
  return script(data, "ld-website")
}

/**
 * BreadcrumbList JSON-LD. Pasa el array de {name, path} ya ordenado de
 * raíz a hoja (sin el dominio). El componente lo convierte a URLs absolutas.
 *
 * Ejemplo: <BreadcrumbJsonLd items={[
 *   { name: "Inicio", path: "/" },
 *   { name: "Cursos", path: "/cursos" },
 *   { name: "Ads con IA", path: "/cursos/ads" },
 * ]} />
 */
export function BreadcrumbJsonLd({
  items,
}: {
  items: Array<{ name: string; path: string }>
}) {
  const origin = getAcademiaPublicOrigin()
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${origin}${item.path === "/" ? "" : item.path}`,
    })),
  }
  return script(data, "ld-breadcrumbs")
}

/**
 * Course JSON-LD para las páginas detalle de curso. Requiere mínimo
 * name + description + provider. El resto (offers, image, etc.) se
 * incluye si está disponible.
 */
export function CourseJsonLd({
  path,
  name,
  description,
  imageUrl,
  priceCents,
  currency = "EUR",
}: {
  path: string
  name: string
  description: string
  imageUrl?: string | null
  priceCents?: number | null
  currency?: string
}) {
  const origin = getAcademiaPublicOrigin()
  const url = `${origin}${path}`
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    url,
    inLanguage: SITE_LOCALE,
    provider: {
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: ORG_NAME,
    },
  }
  if (imageUrl) data.image = imageUrl
  if (priceCents !== null && priceCents !== undefined) {
    data.offers = {
      "@type": "Offer",
      price: (priceCents / 100).toFixed(2),
      priceCurrency: currency,
      url,
      availability: "https://schema.org/InStock",
    }
  }
  return script(data, "ld-course")
}

/**
 * Si el agente ha escrito un JSON-LD personalizado en `seo_overrides.jsonld`
 * para este path, lo emite y devuelve `true` (para que el page no pinte el
 * default). Si no hay override, no pinta nada y devuelve `false`.
 *
 * Pensado para envolver los JSON-LD por-página:
 *
 *   const overridden = await renderJsonLdOverride(path)
 *   return (<>
 *     {overridden}
 *     {!overridden && <CourseJsonLd ... />}
 *   </>)
 *
 * En la práctica, mejor usar el helper `<PageJsonLd>` de abajo.
 */
export async function getJsonLdOverride(path: string) {
  const override = await getSeoOverride(path)
  if (!override?.jsonld) return null
  return script(override.jsonld, "ld-override")
}
