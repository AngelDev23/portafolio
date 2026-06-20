import type { Metadata } from 'next'
import { Geist, Inter, JetBrains_Mono, UnifrakturMaguntia } from 'next/font/google'
import './academia-globals.css'
import { VersionBadge } from '@/components/academia/version-badge'
import { CookieBanner } from '@/components/consent/cookie-banner'
import { AnalyticsMount } from '@/components/analytics/analytics-mount'
import { PublicPathInjector } from '@/components/academia/public-path-injector'
import { OrganizationJsonLd, WebSiteJsonLd } from '@/lib/seo/jsonld'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

// Geist como display para titulares — carácter técnico-moderno, sale de
// la fuente "Inter por defecto" que delata las webs hechas con IA.
const geist = Geist({
  subsets: ['latin'],
  variable: '--font-display',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
})

const blackletter = UnifrakturMaguntia({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-blackletter',
})

export const metadata: Metadata = {
  title: 'Pirinai Academy — Aprende IA sin perder el tiempo',
  description:
    'Deja de probar 500 herramientas. Aprende workflows de IA curados, stacks reales y prompts útiles.',
  icons: {
    icon: [
      { url: '/icon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: '/apple-icon.png',
  },
}

export default function AcademiaSiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`dark ${inter.variable} ${geist.variable} ${jetbrainsMono.variable} ${blackletter.variable} font-sans antialiased min-h-screen`}
    >
      {/*
        PublicPathInjector envuelve TODO el árbol de marketing (incluido
        CookieBanner y otros componentes globales que también resuelven
        hrefs internos) para que cualquier client component pueda usar
        `useAcademiaPathname()` y generar enlaces canónicos en SSR.
      */}
      <PublicPathInjector>
        {children}
        <OrganizationJsonLd />
        <WebSiteJsonLd />
        <VersionBadge />
        <CookieBanner />
        <AnalyticsMount />
      </PublicPathInjector>
    </div>
  )
}
