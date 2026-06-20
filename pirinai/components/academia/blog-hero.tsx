"use client"

import Link from "next/link"
import { ArrowRight, Calendar, Clock, Lock } from "lucide-react"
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
      month: "long",
      year: "numeric",
    }).format(new Date(iso))
  } catch {
    return ""
  }
}

/**
 * Hero editorial del índice de /blog: post más reciente con tipografía
 * masiva, eyebrow monospace, excerpt en cuerpo, meta byline + reading
 * time, y cover full-bleed debajo.
 *
 * Inspirado en Stratechery, The Information y Linear blog.
 */
export function BlogHero({ post }: { post: BlogPostListing }) {
  const pathname = useAcademiaPathname()
  const href = resolveAcademiaBrowseHref(pathname, `/blog/${post.slug}`)

  return (
    <article className="border-b border-foreground/10 pb-16 sm:pb-20">
      <Link href={href} className="group block">
        {/* Eyebrow */}
        <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/55 sm:text-[11px]">
          <span className="text-primary">{categoryLabel(post.category)}</span>
          <span className="text-foreground/30">·</span>
          {post.published_at && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3" aria-hidden />
              {formatDate(post.published_at)}
            </span>
          )}
          {post.is_paywalled && (
            <>
              <span className="text-foreground/30">·</span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Lock className="size-2.5" />
                Premium
              </span>
            </>
          )}
        </div>

        {/* Headline */}
        <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-6xl lg:text-7xl">
          {post.title}
        </h1>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-foreground/70 sm:text-xl">
            {post.excerpt}
          </p>
        )}

        {/* Byline + meta + CTA */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground/55">
          {post.author_name && (
            <span className="inline-flex items-center gap-2">
              {post.author_avatar_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={post.author_avatar_url}
                  alt={post.author_name}
                  className="size-6 rounded-full object-cover"
                />
              )}
              <span className="font-semibold text-foreground/85">
                {post.author_name}
              </span>
            </span>
          )}
          {post.reading_time_min ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden />
              {post.reading_time_min} min de lectura
            </span>
          ) : null}
          <span className="ml-auto inline-flex items-center gap-1 text-primary opacity-0 transition-opacity group-hover:opacity-100">
            Leer
            <ArrowRight className="size-4" />
          </span>
        </div>

        {/* Cover */}
        {post.cover_image_url && (
          <div className="mt-10 overflow-hidden rounded-2xl border border-foreground/10 sm:mt-12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.cover_image_url}
              alt={post.title}
              className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
          </div>
        )}
      </Link>
    </article>
  )
}
