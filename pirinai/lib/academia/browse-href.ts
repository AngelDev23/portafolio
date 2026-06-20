/**
 * Ajusta enlaces del marketing Academy según el contexto de navegación:
 *
 * - Producción (academia.pirinai.com): el middleware reescribe internamente;
 *   el browser URL es `/terminos`, `usePathname()` devuelve `/terminos`.
 *   No se añade prefijo — el middleware lo gestiona.
 *
 * - Localhost con prefijo `/academia`: el browser URL es `/academia/terminos`,
 *   `usePathname()` devuelve `/academia/terminos`.
 *   Se prefija con `/academia` para que el middleware pueda reescribir.
 *
 * - Preview / acceso directo `/academia-site/...`: `usePathname()` devuelve
 *   `/academia-site/terminos`. Se prefija con `/academia-site`.
 */
export function resolveAcademiaBrowseHref(
  pathname: string | null | undefined,
  href: string,
): string {
  if (!href.startsWith('/')) return href

  const p = pathname ?? ''
  const q = href.indexOf('?')
  const pathOnly = q === -1 ? href : href.slice(0, q)
  const query = q === -1 ? '' : href.slice(q)

  // API/legacy academy nunca se prefijan
  if (pathOnly.startsWith('/academy') || pathOnly.startsWith('/api')) {
    return href
  }

  if (p.startsWith('/academia-site')) {
    // Preview: auth y dashboard quedan en root; el resto se prefija con /academia-site
    if (href.startsWith('/academia-site')) return href
    if (pathOnly.startsWith('/auth') || pathOnly.startsWith('/dashboard')) return href
    return `/academia-site${pathOnly}${query}`
  }

  if (p === '/academia' || p.startsWith('/academia/')) {
    // Localhost: academia se sirve bajo /academia
    return `/academia${pathOnly}${query}`
  }

  // Producción (academia.pirinai.com): sin prefijo, el middleware reescribe
  return href
}

/**
 * Devuelve la ruta "home" de Academia según el contexto de navegación.
 */
export function resolveAcademiaHomeHref(
  pathname: string | null | undefined,
): string {
  const p = pathname ?? ''
  if (p.startsWith('/academia-site')) return '/academia-site'
  if (p === '/academia' || p.startsWith('/academia/')) return '/academia'
  return '/'
}
