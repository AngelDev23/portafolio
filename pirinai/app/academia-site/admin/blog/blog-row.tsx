"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Pencil } from "lucide-react"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import type { BlogPost } from "@/lib/blog/types"

function formatDate(iso: string | null): string {
  if (!iso) return "—"
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso))
  } catch {
    return "—"
  }
}

const STATUS_STYLES: Record<string, string> = {
  draft: "border-foreground/15 bg-foreground/[0.04] text-foreground/60",
  published: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  archived: "border-rose-500/30 bg-rose-500/10 text-rose-300",
}

/**
 * Row clicable del listado de admin/blog. Cliente para poder usar
 * usePathname() y resolveAcademiaBrowseHref — el href se prefija
 * según el contexto (prod / localhost /academia / preview /academia-site).
 */
export function AdminBlogRow({ post }: { post: BlogPost }) {
  const pathname = usePathname()
  const href = resolveAcademiaBrowseHref(pathname, `/admin/blog/${post.id}`)

  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-foreground/[0.025] p-4 transition-colors hover:border-primary/30 hover:bg-foreground/[0.04]"
    >
      {post.cover_image_url ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={post.cover_image_url}
          alt=""
          className="size-16 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="size-16 shrink-0 rounded-lg bg-gradient-to-br from-primary/20 to-accent/10" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              STATUS_STYLES[post.status] ?? STATUS_STYLES.draft
            }`}
          >
            {post.status}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-foreground/45">
            {post.category}
          </span>
          {post.is_paywalled && (
            <span className="text-[10px] font-semibold text-amber-300">
              🔒 Premium
            </span>
          )}
        </div>
        <h2 className="mt-1 truncate text-base font-semibold text-foreground group-hover:text-primary">
          {post.title}
        </h2>
        <p className="mt-0.5 text-xs text-foreground/50">
          {post.slug} · publicado {formatDate(post.published_at)} · actualizado {formatDate(post.updated_at)}
        </p>
      </div>

      <Pencil className="size-4 shrink-0 text-foreground/40 transition-colors group-hover:text-primary" />
    </Link>
  )
}
