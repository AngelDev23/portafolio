import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabasePublishableKey, getSupabaseUrl } from './env'

export type UpdateSessionOptions = {
  /** Si se define, la respuesta usa NextResponse.rewrite (fiable en Vercel). */
  rewriteTo?: URL
}

export async function updateSession(
  request: NextRequest,
  options?: UpdateSessionOptions,
) {
  const buildResponse = () =>
    options?.rewriteTo
      ? NextResponse.rewrite(options.rewriteTo, { request })
      : NextResponse.next({ request })

  let supabaseResponse = buildResponse()

  const supabaseUrl = getSupabaseUrl()
  const supabasePublishableKey = getSupabasePublishableKey()

  if (!supabaseUrl || !supabasePublishableKey) {
    return supabaseResponse
  }

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        )
        supabaseResponse = buildResponse()
        cookiesToSet.forEach(({ name, value, options: cookieOpts }) =>
          supabaseResponse.cookies.set(name, value, cookieOpts),
        )
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAuthGuestPage =
    request.nextUrl.pathname.startsWith('/auth/login') ||
    request.nextUrl.pathname.startsWith('/auth/sign-up') ||
    request.nextUrl.pathname.startsWith('/auth/sign-up-success')

  if (isAuthGuestPage && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // /tools/* es publico desde 2026-05-24 (capa SEO agresivo) — el paywall
  // del prompt vive dentro del componente con server-side gate, no aqui.
  const isAlumnoArea =
    request.nextUrl.pathname.startsWith('/dashboard') ||
    request.nextUrl.pathname.startsWith('/academy') ||
    request.nextUrl.pathname.startsWith('/admin')

  if (isAlumnoArea && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('next', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
