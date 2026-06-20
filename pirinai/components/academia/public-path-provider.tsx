"use client"

import { createContext, useContext } from "react"
import { usePathname } from "next/navigation"

/**
 * Pathname público (pre-rewrite del middleware) para los client components
 * del marketing de Academia. Sin esto, `usePathname()` en SSR devuelve la
 * ruta REESCRITA (`/academia-site/...`) y `resolveAcademiaBrowseHref`
 * prefija todos los hrefs internos con `/academia-site/` — lo que rompe
 * SEO porque robots.txt bloquea `/academia-site/`.
 *
 * Flujo:
 *  1. `middleware.ts` setea `x-pirinai-public-path` con el path original.
 *  2. `<PublicPathInjector>` (server) lo lee con `headers()` y monta el
 *     provider con el valor.
 *  3. Los client components usan `useAcademiaPathname()` en vez de
 *     `usePathname()` y obtienen el path canónico durante el SSR. Tras la
 *     hidratación se mantiene consistente con la URL del navegador.
 */
const PublicPathContext = createContext<string | null>(null)

export function PublicPathProvider({
  value,
  children,
}: {
  value: string | null
  children: React.ReactNode
}) {
  return (
    <PublicPathContext.Provider value={value}>
      {children}
    </PublicPathContext.Provider>
  )
}

/**
 * Pathname público a usar para resolver hrefs internos. Prioridad:
 *  - Valor del provider (path original capturado por el middleware).
 *  - Fallback a `usePathname()` (suficiente en cliente tras hidratación,
 *    y único disponible en rutas sin rewrite — preview `/academia-site/...`
 *    o local `/academia/...`).
 */
export function useAcademiaPathname(): string {
  const provided = useContext(PublicPathContext)
  const fallback = usePathname()
  return provided ?? fallback ?? ""
}
