"use client"

import { useActionState } from "react"
import Link from "next/link"
import { ArrowRight, Mail, Rss, Send, Sparkles } from "lucide-react"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import { joinWaitlist, type WaitlistState } from "@/app/academia-site/actions"
import { BLOG_CATEGORIES, type BlogPostListing } from "@/lib/blog/types"

function categoryLabel(slug: string): string {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug
}

function relativeTime(iso: string | null): string {
  if (!iso) return ""
  try {
    const diff = Date.now() - new Date(iso).getTime()
    const min = Math.floor(diff / 60_000)
    if (min < 1) return "ahora"
    if (min < 60) return `${min} min`
    const h = Math.floor(min / 60)
    if (h < 24) return `hace ${h}h`
    const d = Math.floor(h / 24)
    if (d < 7) return `hace ${d}d`
    return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" }).format(new Date(iso))
  } catch {
    return ""
  }
}

const SOCIALS: Array<{ label: string; href: string; visible: boolean }> = [
  // Mete tus handles reales aquí cuando los tengas. visible:false oculta el item.
  { label: "X", href: "https://x.com/pirinai", visible: false },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/pirinai", visible: false },
  { label: "GitHub", href: "https://github.com/invictorrr", visible: true },
]

type Props = {
  recent: BlogPostListing[]
  categories: Array<{ category: string; count: number }>
}

export function BlogSidebar({ recent, categories }: Props) {
  return (
    <aside className="lg:sticky lg:top-28 space-y-8 self-start">
      <RecentPosts posts={recent} />
      <CategoriesPanel categories={categories} />
      <NewsletterPanel />
      <SocialPanel />
    </aside>
  )
}

/* ─── Sub-paneles ────────────────────────────────────────────────────── */

function PanelShell({
  title,
  children,
  rightActions,
}: {
  title: string
  children: React.ReactNode
  rightActions?: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/60">
          {title}
        </h3>
        {rightActions}
      </div>
      {children}
    </section>
  )
}

function RecentPosts({ posts }: { posts: BlogPostListing[] }) {
  const pathname = useAcademiaPathname()
  if (posts.length === 0) return null
  return (
    <PanelShell title="Lo último">
      <ol className="space-y-3.5">
        {posts.map((post, i) => {
          const href = resolveAcademiaBrowseHref(pathname, `/blog/${post.slug}`)
          return (
            <li key={post.id} className="group">
              <Link href={href} className="flex items-start gap-3">
                <span className="mt-0.5 font-mono text-[10px] font-bold text-foreground/35 group-hover:text-primary/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground/85 transition-colors group-hover:text-primary">
                    {post.title}
                  </p>
                  <p className="mt-1 text-[11px] text-foreground/45">
                    {relativeTime(post.published_at)} ·{" "}
                    <span className="text-foreground/55">{categoryLabel(post.category)}</span>
                  </p>
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </PanelShell>
  )
}

function CategoriesPanel({
  categories,
}: {
  categories: Array<{ category: string; count: number }>
}) {
  const pathname = useAcademiaPathname()
  if (categories.length === 0) return null
  return (
    <PanelShell
      title="Categorías"
      rightActions={
        <a
          href={resolveAcademiaBrowseHref(pathname, "/blog/rss.xml")}
          className="inline-flex items-center gap-1 rounded-full border border-foreground/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground/55 transition-colors hover:border-primary/30 hover:text-primary"
          title="Suscribirse via RSS"
        >
          <Rss className="size-2.5" />
          RSS
        </a>
      }
    >
      <ul className="space-y-2">
        {categories.map(({ category, count }) => (
          <li key={category}>
            <div className="group flex items-center justify-between gap-3 text-sm">
              <span className="text-foreground/80">{categoryLabel(category)}</span>
              <span className="font-mono text-xs text-foreground/40">{count}</span>
            </div>
          </li>
        ))}
      </ul>
    </PanelShell>
  )
}

function NewsletterPanel() {
  const [state, formAction, pending] = useActionState<WaitlistState, FormData>(
    joinWaitlist,
    { ok: false, message: "" },
  )
  return (
    <PanelShell title="Newsletter">
      <p className="mb-4 text-sm leading-relaxed text-foreground/70">
        El resumen semanal de IA aplicada. Sin spam, sin humo.
      </p>
      <form action={formAction} className="space-y-2">
        <input type="hidden" name="source" value="blog_newsletter" />
        <label htmlFor="blog-sidebar-email" className="sr-only">
          Email
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-foreground/40"
            aria-hidden
          />
          <input
            id="blog-sidebar-email"
            type="email"
            name="email"
            required
            placeholder="tu@email.com"
            autoComplete="email"
            className="w-full rounded-lg border border-foreground/10 bg-foreground/[0.04] py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-foreground transition-transform hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100"
        >
          <Sparkles className="size-3.5" />
          {pending ? "Apuntándote…" : "Suscribirme"}
        </button>
      </form>
      {state.message && (
        <p
          className={`mt-2 text-[11px] ${
            state.ok ? "text-emerald-300" : "text-rose-300"
          }`}
          role="status"
        >
          {state.message}
        </p>
      )}
    </PanelShell>
  )
}

function SocialPanel() {
  const visible = SOCIALS.filter((s) => s.visible)
  if (visible.length === 0) return null
  return (
    <PanelShell title="Síguenos">
      <ul className="space-y-2">
        {visible.map((s) => (
          <li key={s.label}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between text-sm text-foreground/80 transition-colors hover:text-primary"
            >
              <span>{s.label}</span>
              <ArrowRight className="size-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
            </a>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-foreground/35"
        aria-hidden
      >
        <Send className="size-2.5" />
        <span className="sr-only">Compartir</span>
      </button>
    </PanelShell>
  )
}
