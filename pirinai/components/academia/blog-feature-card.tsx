"use client"

import Link from "next/link"
import { Calendar, Clock, Lock } from "lucide-react"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import { BLOG_CATEGORIES, type BlogPostListing } from "@/lib/blog/types"

function categoryLabel(slug: string): string {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug
}

function formatDate(iso: string | null): string {
  if (!iso) return ""
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso))
  } catch {
    return ""
  }
}

/**
 * Card "feature" — más grande y editorial que BlogCard. Pensado para
 * los slots inmediatamente después del hero (2-col asimétrico).
 *
 * Diferencias con BlogCard:
 *  - Cover más alto (aspect 4/3)
 *  - Headline 28-32px en lugar de 18px
 *  - Excerpt completo (no line-clamp-2)
 *  - Más respiración en el padding
 */
export function BlogFeatureCard({ post }: { post: BlogPostListing }) {
  const pathname = useAcademiaPathname()
  const href = resolveAcademiaBrowseHref(pathname, `/blog/${post.slug}`)

  return (
    <Link href={href} className="group block">
      {/* Cover */}
      {post.cover_image_url && (
        <div className="relative mb-5 aspect-[4/3] w-full overflow-hidden rounded-xl border border-foreground/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      )}

      {/* Body */}
      <div>
        {/* Eyebrow */}
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/55">
          <span className="text-primary">{categoryLabel(post.category)}</span>
          {post.published_at && (
            <>
              <span className="text-foreground/30">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-2.5" aria-hidden />
                {formatDate(post.published_at)}
              </span>
            </>
          )}
          {post.is_paywalled && (
            <>
              <span className="text-foreground/30">·</span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Lock className="size-2.5" />
              </span>
            </>
          )}
        </div>

        {/* Headline */}
        <h2 className="mt-3 text-balance text-2xl font-bold leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-3xl">
          {post.title}
        </h2>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="mt-3 text-base leading-relaxed text-foreground/65">
            {post.excerpt}
          </p>
        )}

        {/* Meta */}
        <div className="mt-4 flex items-center gap-4 text-xs text-foreground/50">
          {post.author_name && (
            <span className="font-semibold text-foreground/65">
              {post.author_name}
            </span>
          )}
          {post.reading_time_min ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3" aria-hidden />
              {post.reading_time_min} min
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
