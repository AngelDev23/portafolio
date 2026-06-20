"use client"

import Link from "next/link"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import { BLOG_CATEGORIES, type BlogPostListing } from "@/lib/blog/types"

function categoryLabel(slug: string): string {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug
}

/**
 * Bloque "Sigue leyendo" al final del post. 3 posts de la misma categoría,
 * ordenados por published_at desc. Si la categoría no tiene más posts, no
 * se renderiza (cuidado: usa esto con array vacío o length-check antes).
 */
export function RelatedPosts({ posts }: { posts: BlogPostListing[] }) {
  const pathname = useAcademiaPathname()
  if (posts.length === 0) return null

  return (
    <section className="mt-20 border-t border-foreground/10 pt-12">
      <h2 className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/55">
        Sigue leyendo
      </h2>
      <ul className="mt-6 space-y-6">
        {posts.map((post) => {
          const href = resolveAcademiaBrowseHref(pathname, `/blog/${post.slug}`)
          return (
            <li key={post.id}>
              <Link href={href} className="group block">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/55">
                  <span className="text-primary">{categoryLabel(post.category)}</span>
                  {post.reading_time_min ? (
                    <>
                      <span className="text-foreground/30">·</span>
                      <span>{post.reading_time_min} min</span>
                    </>
                  ) : null}
                </div>
                <h3 className="mt-1.5 text-balance text-xl font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="mt-2 line-clamp-2 text-sm text-foreground/65">
                    {post.excerpt}
                  </p>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
