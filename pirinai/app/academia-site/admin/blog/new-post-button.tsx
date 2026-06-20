"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Plus } from "lucide-react"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"

export function NewBlogPostButton() {
  const pathname = usePathname()
  const href = resolveAcademiaBrowseHref(pathname, "/admin/blog/new")
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2.5 text-sm font-semibold text-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
    >
      <Plus className="size-4" />
      Nuevo post
    </Link>
  )
}
