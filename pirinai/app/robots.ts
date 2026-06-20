import type { MetadataRoute } from "next"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"

/**
 * robots.txt para academia.pirinai.com.
 *
 * Permite indexar todo el marketing público; bloquea:
 *  - /admin/*       → panel administrativo
 *  - /teacher       → herramienta interna de creación
 *  - /api/*         → endpoints
 *  - /auth/*        → flujo de login/logout
 *  - /dashboard/*   → área autenticada
 *  - /academia-site/* → rutas internas tras la reescritura del middleware
 *
 * /tools/* AHORA SE INDEXA (cambio 2026-05-24 SEO agresivo): los presets
 * son tutoriales públicos con paywall blando del prompt. Su contenido
 * pedagógico es el lead magnet para captar tráfico SEO.
 *
 * Se sirve en /robots.txt (la middleware lo exempta de la reescritura
 * host-based en lib/academia-host.ts).
 */
export default function robots(): MetadataRoute.Robots {
  const base = getAcademiaPublicOrigin()
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/teacher",
          "/api/",
          "/auth/",
          "/dashboard",
          "/dashboard/",
          "/academia-site/",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base.replace(/^https?:\/\//, ""),
  }
}
