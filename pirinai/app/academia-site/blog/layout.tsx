import { MarketingChrome } from "@/components/academia/marketing-chrome"
import { FloatingNebulae } from "@/components/academia/floating-nebulae"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"

const origin = getAcademiaPublicOrigin()

/**
 * Auto-discovery de RSS + JSON Feed: feed readers (Feedly, Inoreader,
 * Reeder, NetNewsWire) y agentes detectan estos <link rel="alternate">
 * automáticamente al pegar la URL del blog.
 *
 * Las renderizamos en JSX (React 19 + Next 16 las hoistea al <head>)
 * en vez de via metadata.alternates.types, porque cada page tiene su
 * propio generateMetadata que sobreescribe alternates de raíz.
 */
export default function BlogLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <MarketingChrome decoration={<FloatingNebulae />}>
      <link
        rel="alternate"
        type="application/rss+xml"
        title="Pirinai Academy Blog (RSS)"
        href={`${origin}/blog/rss.xml`}
      />
      <link
        rel="alternate"
        type="application/feed+json"
        title="Pirinai Academy Blog (JSON Feed)"
        href={`${origin}/blog/feed.json`}
      />
      {children}
    </MarketingChrome>
  )
}
