"use client"

import Script from "next/script"
import { useConsent } from "@/lib/consent"

/**
 * Microsoft Clarity — heatmaps + session recordings.
 * Activación: NEXT_PUBLIC_CLARITY_PROJECT_ID + consent 'analytics'.
 *
 * Clarity es gratis y RGPD-friendly por defecto (no almacena IPs ni cookies
 * de terceros sin máscara), pero igual lo gateamos por consent — la AEPD lo
 * exige explícitamente para cualquier sesión-recording.
 */
export function ClarityScript() {
  const { state } = useConsent()
  const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID

  if (!projectId) return null
  if (!state?.analytics) return null

  return (
    <Script id="ms-clarity" strategy="afterInteractive">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${projectId}");
      `}
    </Script>
  )
}
