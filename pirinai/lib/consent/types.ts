/**
 * Categorías estándar de consentimiento (RGPD / LSSI).
 * - 'necessary': cookies técnicas (auth supabase, csrf, etc.) — siempre activa,
 *                no requiere consent del usuario.
 * - 'analytics': medición agregada de uso (GA4, Microsoft Clarity).
 * - 'marketing': publicidad, retargeting (LinkedIn Insight, Meta Pixel,
 *                Google Ads).
 */
export type ConsentCategory = "necessary" | "analytics" | "marketing"

/**
 * Estado de consent guardado en localStorage + cookie. Versionado para poder
 * invalidar consents antiguos si añadimos categorías nuevas o cambia el copy
 * del banner (cumplimiento RGPD: cambio material → re-solicitar).
 */
export type ConsentState = {
  version: number
  necessary: true
  analytics: boolean
  marketing: boolean
  /** ISO 8601 — cuándo el usuario tomó la decisión */
  decidedAt: string
}

export type ConsentDecision = Pick<ConsentState, "analytics" | "marketing">
