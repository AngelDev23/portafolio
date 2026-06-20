"use client"

import Script from "next/script"
import { useConsent } from "@/lib/consent"

/**
 * Google Analytics 4 — solo se carga si:
 *  1. El env var NEXT_PUBLIC_GA4_MEASUREMENT_ID está configurado.
 *  2. El usuario ha consentido la categoría 'analytics'.
 *
 * Si revoca el consent, el script desaparece del DOM en el siguiente render.
 */
export function GA4Script() {
  const { state } = useConsent()
  const id = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID

  if (!id) return null
  if (!state?.analytics) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${id}', { anonymize_ip: true });
        `}
      </Script>
    </>
  )
}
