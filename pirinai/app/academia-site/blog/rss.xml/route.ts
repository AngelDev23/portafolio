import { NextResponse } from "next/server"
import { getPublishedPosts } from "@/lib/blog/queries"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"

/**
 * RSS 2.0 feed del blog (academia.pirinai.com/blog/rss.xml).
 *
 * Sirve solo el preview (title + excerpt + cover URL + link al post),
 * NUNCA el contenido premium. Así respeta el paywall: las feeds son
 * gancho para atraer al sitio, no sustituto del producto.
 *
 * Cache: revalidate cada 600s (10 min). Los lectores de feed polean
 * cada 15-60 min normalmente, así que 10 min es más fresco que su poll
 * típico sin disparar coste.
 */
export const revalidate = 600

const CHANNEL_TITLE = "Pirinai Academy"
const CHANNEL_DESCRIPTION =
  "Cobertura curada de herramientas, modelos y workflows de IA. Análisis directo, sin humo. Lo que importa para tu negocio."

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function cdata(s: string): string {
  // CDATA no puede contener "]]>"; el escape estándar es romper el cierre.
  return `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`
}

export async function GET(): Promise<NextResponse> {
  const origin = getAcademiaPublicOrigin()
  const posts = await getPublishedPosts({ limit: 50 })

  const lastBuildDate = new Date(
    posts[0]?.published_at ?? Date.now(),
  ).toUTCString()

  const items = posts
    .map((post) => {
      const url = `${origin}/blog/${post.slug}`
      const pubDate = new Date(post.published_at ?? Date.now()).toUTCString()
      const cover = post.cover_image_url
        ? `\n      <enclosure url="${escapeXml(post.cover_image_url)}" type="image/jpeg" length="0" />`
        : ""
      return `    <item>
      <title>${cdata(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${cdata(post.excerpt ?? "")}</description>${cover}
    </item>`
    })
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(CHANNEL_TITLE)}</title>
    <link>${escapeXml(`${origin}/blog`)}</link>
    <description>${cdata(CHANNEL_DESCRIPTION)}</description>
    <language>es-ES</language>
    <atom:link href="${escapeXml(`${origin}/blog/rss.xml`)}" rel="self" type="application/rss+xml" />
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <generator>Next.js (Pirinai Academy)</generator>
${items}
  </channel>
</rss>
`

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=600, stale-while-revalidate=86400",
    },
  })
}
