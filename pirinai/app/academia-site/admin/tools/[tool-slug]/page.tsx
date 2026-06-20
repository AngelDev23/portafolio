import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink, Film, Lock, Pencil, Plus, Wand2 } from "lucide-react"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import {
  getAllPresetsForToolAdmin,
  getToolBySlugAdmin,
} from "@/lib/tools/queries"
import { ToolForm } from "../tool-form"

export const metadata = {
  title: "Editar tool | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ "tool-slug": string }>
}

const STATUS_STYLES: Record<string, string> = {
  live: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  beta: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  "coming-soon": "border-amber-500/30 bg-amber-500/10 text-amber-300",
  archived: "border-rose-500/30 bg-rose-500/10 text-rose-300",
}

export default async function EditToolPage({ params }: Props) {
  await requireAcademyAdmin()
  const { "tool-slug": slug } = await params
  const tool = await getToolBySlugAdmin(slug)
  if (!tool) notFound()
  const presets = await getAllPresetsForToolAdmin(slug)

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/academia-site/admin/tools"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Volver al listado
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {tool.name}
        </h1>
        <Link
          href={`/academia-site/tools/${tool.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-foreground/60 hover:text-primary"
        >
          Ver tool pública
          <ExternalLink className="size-3" />
        </Link>
      </div>
      <p className="mt-2 text-sm text-foreground/60">
        ID: <code className="rounded bg-foreground/10 px-1 text-[11px]">{tool.id}</code>
      </p>

      {/* Sección 1: edit tool */}
      <section className="mt-10 rounded-3xl border border-white/10 bg-foreground/[0.025] p-6 sm:p-8">
        <h2 className="mb-6 text-xs font-bold uppercase tracking-[0.28em] text-foreground/55">
          Datos de la tool
        </h2>
        <ToolForm mode="edit" tool={tool} />
      </section>

      {/* Sección 2: presets */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Presets
            </h2>
            <p className="mt-1 text-sm text-foreground/60">
              {presets.length} {presets.length === 1 ? "preset" : "presets"} en
              esta tool.
            </p>
          </div>
          <Link
            href={`/academia-site/admin/tools/${tool.slug}/new`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2.5 text-sm font-semibold text-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
          >
            <Plus className="size-4" />
            Nuevo preset
          </Link>
        </div>

        {presets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-foreground/[0.015] p-10 text-center text-sm text-foreground/55">
            Aún no hay presets en esta tool. Crea el primero.
          </div>
        ) : (
          <ul className="space-y-3">
            {presets.map((preset) => (
              <li key={preset.id}>
                <Link
                  href={`/academia-site/admin/tools/${tool.slug}/${preset.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-foreground/[0.025] p-4 transition-colors hover:border-primary/30 hover:bg-foreground/[0.04]"
                >
                  {preset.thumbnail_url || preset.example_image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={
                        (preset.thumbnail_url ?? preset.example_image_url) as string
                      }
                      alt=""
                      className="size-16 shrink-0 rounded-lg object-cover"
                    />
                  ) : preset.example_video_url ? (
                    <video
                      src={preset.example_video_url}
                      muted
                      playsInline
                      preload="metadata"
                      className="size-16 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-accent/10">
                      <Wand2 className="size-5 text-primary/70" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          STATUS_STYLES[preset.status] ?? STATUS_STYLES.live
                        }`}
                      >
                        {preset.status}
                      </span>
                      {preset.mode === "generate" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                          <Film className="size-2.5" />
                          Generar
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-foreground/15 bg-foreground/[0.04] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground/60">
                          <Lock className="size-2.5" />
                          Prompt
                        </span>
                      )}
                      <span className="text-[10px] uppercase tracking-wider text-foreground/45">
                        sort {preset.sort_order}
                      </span>
                    </div>
                    <h3 className="mt-1 truncate text-base font-semibold text-foreground group-hover:text-primary">
                      {preset.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-foreground/50">
                      {preset.slug} · {preset.duration_seconds}s · {preset.aspect_ratio}
                      {preset.credit_cost > 0
                        ? ` · ${preset.credit_cost} créd.`
                        : ""}
                    </p>
                  </div>

                  <Pencil className="size-4 shrink-0 text-foreground/40 transition-colors group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
