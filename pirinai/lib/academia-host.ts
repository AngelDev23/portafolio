import type { NextRequest } from 'next/server'

const DEFAULT_ACADEMIA_HOST = 'academia.pirinai.com'

/** Host visible al usuario (Vercel suele rellenar `host`; algunos proxies usan `x-forwarded-host`). */
export function getRequestHost(request: NextRequest): string | null {
  const direct = request.headers.get('host')
  if (direct) return direct
  const forwarded = request.headers.get('x-forwarded-host')
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || null
  }
  return null
}

/**
 * Combinación de `host` + `x-forwarded-host` para reglas de middleware.
 * En v0 el `Host` puede ser interno y el dominio público (*.vusercontent.net) solo
 * llega en `x-forwarded-host`; sin esto las políticas de academia fallan en sandbox.
 */
export function getHostHintForAcademiaPolicy(request: NextRequest): string {
  const direct = request.headers.get('host')?.trim() ?? ''
  const forwarded =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ?? ''
  return `${direct}|${forwarded}`.toLowerCase()
}

/**
 * `next dev` en localhost o IP local: permite abrir `/academia-site/...` sin el subdominio real.
 */
export function isDevLocalhostLikeHost(hostHeader: string | null): boolean {
  if (process.env.NODE_ENV !== 'development') return false
  if (!hostHeader) return false
  const host = hostHeader.split(':')[0]?.toLowerCase() ?? ''
  if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0') return true
  if (/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(host)) return true
  return false
}

function configuredHosts(): string[] {
  const raw = process.env.ACADEMIA_HOST?.trim()
  if (!raw) return [DEFAULT_ACADEMIA_HOST]
  return raw
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)
}

export function isAcademiaHost(hostHeader: string | null): boolean {
  if (!hostHeader) return false
  const host = hostHeader.split(':')[0]?.toLowerCase() ?? ''
  const list = configuredHosts()
  return list.some((h) => host === h || host === `www.${h}`)
}

/** Rutas públicas del marketing Academy: se reescriben a /academia-site/... */
export function shouldRewriteAcademiaPath(pathname: string): boolean {
  if (pathname.startsWith('/academia-site')) return false
  if (pathname.startsWith('/auth')) return false
  if (pathname.startsWith('/api')) return false
  if (pathname.startsWith('/dashboard')) return false
  if (pathname === '/robots.txt' || pathname === '/sitemap.xml') return false
  // llms.txt — convención llmstxt.org para agentes (route handler).
  if (pathname === '/llms.txt') return false
  // Archivos de verificación de propiedad (Google Search Console, Bing, etc.):
  // siempre en la raíz, deben servirse tal cual desde /public sin reescritura.
  if (/^\/google[a-z0-9]+\.html$/.test(pathname)) return false
  if (/^\/BingSiteAuth\.xml$/.test(pathname)) return false
  // IndexNow key file: hex 32+ chars + .txt en raíz. Bing/Yandex lo
  // fetch-ean para verificar ownership.
  if (/^\/[a-f0-9]{32,}\.txt$/.test(pathname)) return false
  return true
}

/** En local, como landing principal y academia comparten localhost, exponemos academia bajo /academia. */
export function shouldRewriteLocalAcademiaPath(pathname: string): boolean {
  return (
    pathname === '/academia' ||
    pathname.startsWith('/academia/') ||
    pathname === '/cursos' ||
    pathname.startsWith('/cursos/')
  )
}

export function toAcademiaSitePath(pathname: string): string {
  if (pathname === '/') return '/academia-site'
  if (pathname === '/academia') return '/academia-site'
  if (pathname.startsWith('/academia/')) {
    const stripped = pathname.replace(/^\/academia/, '')
    // auth y dashboard viven en el app root, no bajo academia-site
    if (stripped.startsWith('/auth') || stripped.startsWith('/dashboard')) {
      return stripped
    }
    return `/academia-site${stripped}`
  }
  return `/academia-site${pathname}`
}
