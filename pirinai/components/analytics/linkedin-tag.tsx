"use client"

import Script from "next/script"
import { useConsent } from "@/lib/consent"

/**
 * LinkedIn Insight Tag — targeting B2B + medición de campañas.
 * Activación: NEXT_PUBLIC_LINKEDIN_PARTNER_ID + consent 'marketing'.
 *
 * Para flujo iOS Safari ITP (LinkedIn limita matching con cookies de 3rd party),
 * añadir más adelante Conversions API server-side (out of scope v1).
 */
export function LinkedinTag() {
  const { state } = useConsent()
  const partnerId = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID

  if (!partnerId) return null
  if (!state?.marketing) return null

  return (
    <>
      <Script id="linkedin-partner" strategy="afterInteractive">
        {`
          _linkedin_partner_id = "${partnerId}";
          window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
          window._linkedin_data_partner_ids.push(_linkedin_partner_id);
        `}
      </Script>
      <Script id="linkedin-insight" strategy="afterInteractive">
        {`
          (function(l) {
            if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
            window.lintrk.q=[]}
            var s = document.getElementsByTagName("script")[0];
            var b = document.createElement("script");
            b.type = "text/javascript";b.async = true;
            b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
            s.parentNode.insertBefore(b, s);
          })(window.lintrk);
        `}
      </Script>
      {/* Noscript fallback pixel */}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://px.ads.linkedin.com/collect/?pid=${partnerId}&fmt=gif`}
        />
      </noscript>
    </>
  )
}
