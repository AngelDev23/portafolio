"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"

/**
 * Nav del detalle de post: back al listado + ver post público. Cliente
 * para resolver los hrefs según contexto (prod / localhost /academia /
 * preview /academia-site).
 */
export function BlogPostAdminNav({ slug }: { slug: string }) {
  const pathname = usePathname()
  const backHref = resolveAcademiaBrowseHref(pathname, "/admin/blog")
  const publicHref = resolveAcademiaBrowseHref(pathname, `/blog/${slug}`)

  return (
    <>
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground sm:text-[10px]"
      >
        <ArrowLeft className="size-4" />
        Volver al listado
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Editar post
        </h1>
        <Link
          href={publicHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-foreground/60 hover:text-primary"
        >
          Ver post público
          <ExternalLink className="size-3" />
        </Link>
      </div>
    </>
  )
}
