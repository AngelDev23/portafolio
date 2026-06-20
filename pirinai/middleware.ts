import { updateSession } from '@/lib/supabase/middleware'
import {
  getRequestHost,
  isAcademiaHost,
  shouldRewriteAcademiaPath,
  shouldRewriteLocalAcademiaPath,
  toAcademiaSitePath,
} from '@/lib/academia-host'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const host = getRequestHost(request)
  const pathname = request.nextUrl.pathname
  const isToolsPath = pathname === '/tools' || pathname.startsWith('/tools/')

  if (!isAcademiaHost(host) && pathname.startsWith('/academia-site')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  let rewriteTo: URL | undefined
  const isAcademiaDomain = isAcademiaHost(host)
  const shouldRewriteAcademiaDomainPath =
    isAcademiaDomain && shouldRewriteAcademiaPath(pathname)
  const shouldRewriteLocalPath =
    !isAcademiaDomain && shouldRewriteLocalAcademiaPath(pathname)

  if (isToolsPath || shouldRewriteAcademiaDomainPath || shouldRewriteLocalPath) {
    const url = request.nextUrl.clone()
    url.pathname = toAcademiaSitePath(pathname)
    rewriteTo = url
    // Propagamos el pathname público (pre-rewrite) para que el SSR pueda
    // renderizar hrefs canónicos en lugar de `/academia-site/...`. Sin
    // esto, los client components usan `usePathname()` que en SSR ve la
    // ruta reescrita y `resolveAcademiaBrowseHref` los prefija, dejando
    // todos los enlaces internos bloqueados por robots.txt.
    request.headers.set('x-pirinai-public-path', pathname)
  }

  return updateSession(request, rewriteTo ? { rewriteTo } : undefined)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|webm|mov|m4v|mp3|woff|woff2|ttf)$).*)',
  ],
}
