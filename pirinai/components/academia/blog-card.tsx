"use client"

import Link from "next/link"
import { Lock, Clock, Calendar } from "lucide-react"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import type { BlogPostListing } from "@/lib/blog/types"
import { BLOG_CATEGORIES } from "@/lib/blog/types"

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

export function BlogCard({ post }: { post: BlogPostListing }) {
  const pathname = useAcademiaPathname()
  const href = resolveAcademiaBrowseHref(pathname, `/blog/${post.slug}`)
  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-foreground/[0.025] backdrop-blur-sm transition-[border-color,box-shadow,transform] duration-300 hover:border-primary/40 hover:scale-[1.01] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.45)]"
    >
      {post.cover_image_url && (
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      )}

      <div className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
            {categoryLabel(post.category)}
          </span>
          {post.is_paywalled && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300"
              title="Solo para suscriptores"
            >
              <Lock className="size-2.5" />
              Premium
            </span>
          )}
        </div>

        <h3 className="text-balance text-lg font-semibold leading-tight text-foreground transition-colors group-hover:text-primary sm:text-xl">
          {post.title}
        </h3>

        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/70">
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 flex items-center gap-4 text-[11px] text-foreground/50">
          {post.published_at && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3" aria-hidden />
              {formatDate(post.published_at)}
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
