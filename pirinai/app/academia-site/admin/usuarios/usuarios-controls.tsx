"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { inputClassName } from "../_shared"

/** Search form que resuelve el action al contexto del browser. */
export function UsuariosSearchForm({ defaultQuery }: { defaultQuery: string }) {
  const pathname = usePathname()
  const action = resolveAcademiaBrowseHref(pathname, "/admin/usuarios")
  const clearHref = action
  return (
    <form className="mb-6 flex flex-col gap-3 sm:flex-row" action={action}>
      <input
        name="q"
        defaultValue={defaultQuery}
        placeholder="Buscar por email o UUID en esta página…"
        className={inputClassName("flex-1")}
      />
      <button className="cursor-pointer rounded-full border border-foreground/10 bg-foreground/5 px-5 py-2 text-sm font-semibold backdrop-blur-sm transition-all hover:border-foreground/20 hover:bg-foreground/10">
        Buscar
      </button>
      {defaultQuery ? (
        <Link
          href={clearHref}
          className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-2 text-center text-sm font-semibold text-muted-foreground backdrop-blur-sm transition-all hover:border-white/20 hover:text-foreground"
        >
          Limpiar
        </Link>
      ) : null}
    </form>
  )
}

/** Pagination con prev/next que resuelve href al contexto del browser. */
export function UsuariosPagination({
  page,
  totalPages,
  query,
}: {
  page: number
  totalPages: number
  query: string
}) {
  const pathname = usePathname()
  const base = resolveAcademiaBrowseHref(pathname, "/admin/usuarios")
  const prev = `${base}?page=${Math.max(1, page - 1)}${query ? `&q=${encodeURIComponent(query)}` : ""}`
  const next = `${base}?page=${Math.min(totalPages, page + 1)}${query ? `&q=${encodeURIComponent(query)}` : ""}`

  return (
    <nav className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-transparent shadow-[0_25px_60px_-30px_rgba(0,0,0,0.6)] backdrop-blur-xl flex items-center justify-between gap-4 p-4 text-sm">
      <Link
        href={prev}
        className={`rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-sm transition-all ${
          page <= 1
            ? "pointer-events-none border border-white/5 bg-white/[0.03] text-muted-foreground/40"
            : "border border-white/10 bg-white/[0.05] hover:border-white/20 hover:bg-white/10"
        }`}
      >
        ← Anterior
      </Link>
      <span className="text-muted-foreground">
        Página {page} de {totalPages}
      </span>
      <Link
        href={next}
        className={`rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-sm transition-all ${
          page >= totalPages
            ? "pointer-events-none border border-white/5 bg-white/[0.03] text-muted-foreground/40"
            : "border border-white/10 bg-white/[0.05] hover:border-white/20 hover:bg-white/10"
        }`}
      >
        Siguiente →
      </Link>
    </nav>
  )
}
