/**
 * URL pública de Academia (magic links, canonical, sitemap).
 * Prioridad: ACADEMIA_PUBLIC_URL > primer host en ACADEMIA_HOST > default.
 */
export function getAcademiaPublicOrigin(): string {
  const explicit = process.env.ACADEMIA_PUBLIC_URL?.trim()
  if (explicit) return explicit.replace(/\/$/, '')
  const hosts = process.env.ACADEMIA_HOST?.trim().split(',')[0]?.trim()
  if (hosts) return `https://${hosts.replace(/^https?:\/\//, '').split('/')[0]}`
  return 'https://academia.pirinai.com'
}

/**
 * Enlace desde la web www hacia la entrada de Academia.
 * En desarrollo, preview de Vercel, o v0 sandbox usa `/academia-site`.
 * Solo en producción real (VERCEL_ENV === 'production') usa la URL pública.
 */
export function getAcademiaEntryHrefFromWww(): string {
  // Solo en producción real de Vercel usamos la URL pública externa
  if (process.env.VERCEL_ENV === 'production') {
    return getAcademiaPublicOrigin()
  }
  // En cualquier otro entorno (desarrollo, preview, v0 sandbox) usamos /academia-site
  return '/academia-site'
}
