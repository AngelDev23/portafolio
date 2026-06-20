import { NextResponse } from "next/server"
import { getPublishedPosts } from "@/lib/blog/queries"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"

/**
 * JSON Feed 1.1 (https://www.jsonfeed.org/version/1.1/) del blog en
 * academia.pirinai.com/blog/feed.json. Más fácil de parsear para agentes
 * modernos que el RSS.
 *
 * Sirve solo preview (title + summary + cover + link), NUNCA el premium.
 * Mismo caching que el RSS — 10 min revalidate + stale-while-revalidate.
 */
export const revalidate = 600

const FEED_TITLE = "Pirinai Academy"
const FEED_DESCRIPTION =
  "Cobertura curada de herramientas, modelos y workflows de IA. Análisis directo, sin humo. Lo que importa para tu negocio."
const FEED_LANGUAGE = "es-ES"

export async function GET(): Promise<NextResponse> {
  const origin = getAcademiaPublicOrigin()
  const posts = await getPublishedPosts({ limit: 50 })

  const items = posts.map((post) => {
    const url = `${origin}/blog/${post.slug}`
    const summary = post.excerpt ?? ""
    return {
      id: url,
      url,
      title: post.title,
      summary,
      content_text: summary,
      date_published: post.published_at ?? undefined,
      ...(post.cover_image_url ? { image: post.cover_image_url } : {}),
      tags: [post.category, ...(post.tags ?? [])],
      ...(post.author_name
        ? {
            authors: [
              {
                name: post.author_name,
                ...(post.author_avatar_url ? { avatar: post.author_avatar_url } : {}),
              },
            ],
          }
        : {}),
    }
  })

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: FEED_TITLE,
    home_page_url: `${origin}/blog`,
    feed_url: `${origin}/blog/feed.json`,
    description: FEED_DESCRIPTION,
    language: FEED_LANGUAGE,
    icon: `${origin}/icon.svg`,
    favicon: `${origin}/icon.svg`,
    items,
  }

  return NextResponse.json(feed, {
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=600, stale-while-revalidate=86400",
    },
  })
}
