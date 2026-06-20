"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, BookOpen } from "lucide-react"
import { NeuralBackground } from "@/components/academia/neural-background"
import { SignOutButton } from "@/components/academia/sign-out-button"
import { resolveAcademiaBrowseHref, resolveAcademiaHomeHref } from "@/lib/academia/browse-href"
import { panelCardClassName } from "./_shared"

/**
 * Shell común para todas las páginas de /admin/*. Resuelve hrefs según
 * el contexto del browser (prod academia subdomain / dev /academia /
 * preview /academia-site).
 */
export function AdminShell({
  adminEmail,
  title,
  subtitle,
  backHref,
  rightSlot,
  children,
}: {
  adminEmail: string | null
  title: string
  subtitle?: string
  /** Path lógico sin prefix (ej. "/admin", "/admin/marketing"). Resuelto internamente. */
  backHref?: string
  rightSlot?: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const homeHref = resolveAcademiaHomeHref(pathname)
  const resolvedBack = backHref ? resolveAcademiaBrowseHref(pathname, backHref) : null

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <NeuralBackground />

      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <Link href={homeHref} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="font-semibold">Pirinai Academy</span>
          </Link>

          <div className="flex items-center gap-4">
            {adminEmail && (
              <span className="hidden text-sm text-muted-foreground sm:block">{adminEmail}</span>
            )}
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className={`${panelCardClassName} p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              {resolvedBack && (
                <Link
                  href={resolvedBack}
                  className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="size-3.5" />
                  Volver
                </Link>
              )}
              <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
              {subtitle && (
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
              )}
            </div>
            {rightSlot}
          </div>
        </header>

        {children}
      </div>
    </main>
  )
}

export type AdminNavCardItem = {
  href: string // path lógico (ej "/admin/marketing")
  label: string
  description: string
  icon: React.ReactNode
  tone?: "default" | "primary" | "accent" | "amber" | "sky" | "emerald"
}

const TONE_CLASSES: Record<NonNullable<AdminNavCardItem["tone"]>, string> = {
  default: "border-white/15 bg-white/[0.05] text-foreground",
  primary: "border-primary/25 bg-primary/[0.06] text-foreground",
  accent: "border-accent/25 bg-accent/[0.06] text-foreground",
  amber: "border-amber-400/25 bg-amber-400/[0.06] text-amber-100",
  sky: "border-sky-400/25 bg-sky-400/[0.06] text-sky-100",
  emerald: "border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-100",
}

export function AdminNavCards({ items }: { items: AdminNavCardItem[] }) {
  const pathname = usePathname()
  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const resolved = resolveAcademiaBrowseHref(pathname, item.href)
        const tone = item.tone ?? "default"
        return (
          <Link
            key={item.href}
            href={resolved}
            className={`group flex items-center gap-3 rounded-2xl border p-4 transition-colors hover:bg-foreground/[0.06] ${TONE_CLASSES[tone]}`}
          >
            <div className="shrink-0">{item.icon}</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs opacity-70">{item.description}</p>
            </div>
          </Link>
        )
      })}
    </section>
  )
}
