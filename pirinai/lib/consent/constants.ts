import type { ConsentCategory } from "./types"

/** Bump this when categories change o se modifica el banner copy de manera
 *  material → todos los consents previos quedan invalidados y se re-solicita. */
export const CONSENT_VERSION = 1

/** Clave en localStorage donde vive el ConsentState. */
export const CONSENT_STORAGE_KEY = "pirinai_consent_v1"

/** Nombre del cookie espejo (para que el server pueda decidir SSR si quiere). */
export const CONSENT_COOKIE_NAME = "pirinai_consent"

/** TTL del cookie en segundos (13 meses — máximo recomendado por la AEPD). */
export const CONSENT_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 * 13

/** Custom event para que componentes reaccionen a cambios de consent. */
export const CONSENT_CHANGE_EVENT = "pirinai:consent-changed"

export const CATEGORIES: Array<{
  id: Exclude<ConsentCategory, "necessary">
  label: string
  description: string
}> = [
  {
    id: "analytics",
    label: "Analítica",
    description:
      "Medimos qué páginas visitas, cuánto tiempo te quedas y cómo navegas. Sirve para mejorar la web. Usamos Google Analytics 4 y Microsoft Clarity (heatmaps).",
  },
  {
    id: "marketing",
    label: "Marketing",
    description:
      "Personalizamos campañas y medimos resultados de anuncios. Usamos LinkedIn Insight Tag (y en el futuro Meta Pixel si activamos campañas).",
  },
]
