import Link from "next/link"
import { Pencil, Plus, Wand2 } from "lucide-react"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { getAllToolsForAdmin } from "@/lib/tools/queries"

export const metadata = {
  title: "Tools | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

const STATUS_STYLES: Record<string, string> = {
  live: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  beta: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  "coming-soon": "border-amber-500/30 bg-amber-500/10 text-amber-300",
  archived: "border-rose-500/30 bg-rose-500/10 text-rose-300",
}

export default async function AdminToolsListPage() {
  await requireAcademyAdmin()
  const tools = await getAllToolsForAdmin()

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Tools
          </h1>
          <p className="mt-2 text-sm text-foreground/60">
            {tools.length} {tools.length === 1 ? "tool" : "tools"} en total. Cada
            tool tiene presets gestionados aparte.
          </p>
        </div>
        <Link
          href="/academia-site/admin/tools/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2.5 text-sm font-semibold text-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
        >
          <Plus className="size-4" />
          Nueva tool
        </Link>
      </div>

      {tools.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-foreground/[0.025] p-10 text-center text-sm text-foreground/60">
          Aún no hay tools. Crea la primera.
        </div>
      ) : (
        <ul className="space-y-3">
          {tools.map((tool) => (
            <li key={tool.id}>
              <Link
                href={`/academia-site/admin/tools/${tool.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-foreground/[0.025] p-4 transition-colors hover:border-primary/30 hover:bg-foreground/[0.04]"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Wand2 className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        STATUS_STYLES[tool.status] ?? STATUS_STYLES.live
                      }`}
                    >
                      {tool.status}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-foreground/45">
                      {tool.category}
                    </span>
                    {tool.is_public_visible && (
                      <span className="text-[10px] font-semibold text-emerald-300">
                        🌐 Showcase
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 truncate text-base font-semibold text-foreground group-hover:text-primary">
                    {tool.name}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-foreground/50">
                    {tool.slug} · sort {tool.sort_order}
                    {tool.short_description ? ` · ${tool.short_description}` : ""}
                  </p>
                </div>

                <Pencil className="size-4 shrink-0 text-foreground/40 transition-colors group-hover:text-primary" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
