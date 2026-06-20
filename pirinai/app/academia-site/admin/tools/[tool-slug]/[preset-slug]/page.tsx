import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import {
  getPresetBySlugAdmin,
  getToolBySlugAdmin,
} from "@/lib/tools/queries"
import { PresetForm } from "../../preset-form"

export const metadata = {
  title: "Editar preset | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ "tool-slug": string; "preset-slug": string }>
}

export default async function EditPresetPage({ params }: Props) {
  await requireAcademyAdmin()
  const { "tool-slug": toolSlug, "preset-slug": presetSlug } = await params
  const [tool, preset] = await Promise.all([
    getToolBySlugAdmin(toolSlug),
    getPresetBySlugAdmin(toolSlug, presetSlug),
  ])
  if (!tool || !preset) notFound()

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href={`/academia-site/admin/tools/${tool.slug}`}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Volver a {tool.name}
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {preset.name}
        </h1>
        <Link
          href={`/academia-site/tools/${tool.slug}/${preset.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-foreground/60 hover:text-primary"
        >
          Ver preset público
          <ExternalLink className="size-3" />
        </Link>
      </div>
      <p className="mt-2 text-sm text-foreground/60">
        ID: <code className="rounded bg-foreground/10 px-1 text-[11px]">{preset.id}</code>
      </p>

      <div className="mt-8">
        {/* key=updated_at → tras guardar (el trigger tool_presets_touch_updated_at
            cambia updated_at) el form remonta y reseed todos los defaultValue
            con datos frescos. Sin esto, React 19 resetea los campos no
            controlados al valor viejo y el <select> de estado "revertía". */}
        <PresetForm
          key={preset.updated_at}
          mode="edit"
          toolSlug={tool.slug}
          preset={preset}
        />
      </div>
    </main>
  )
}
