"use client"

import { GA4Script } from "./ga4-script"
import { ClarityScript } from "./clarity-script"
import { LinkedinTag } from "./linkedin-tag"

/**
 * Mount agregado de todos los scripts de tracking. Cada uno se auto-controla
 * vía useConsent() + su propio env var: si no hay env var o no hay consent,
 * retorna null.
 *
 * Para añadir un nuevo pixel (Meta, Google Ads, TikTok), crea su componente
 * gated por consent y añádelo aquí.
 */
export function AnalyticsMount() {
  return (
    <>
      <GA4Script />
      <ClarityScript />
      <LinkedinTag />
    </>
  )
}
