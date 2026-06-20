import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { getToolBySlugAdmin } from "@/lib/tools/queries"
import { PresetForm } from "../../preset-form"

export const metadata = {
  title: "Nuevo preset | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ "tool-slug": string }>
}

export default async function NewPresetPage({ params }: Props) {
  await requireAcademyAdmin()
  const { "tool-slug": slug } = await params
  const tool = await getToolBySlugAdmin(slug)
  if (!tool) notFound()

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href={`/academia-site/admin/tools/${tool.slug}`}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Volver a {tool.name}
      </Link>

      <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground">
        Nuevo preset
      </h1>
      <p className="mt-2 text-sm text-foreground/60">
        Para la tool <strong className="text-foreground/80">{tool.name}</strong>.
      </p>

      <div className="mt-8">
        <PresetForm mode="create" toolSlug={tool.slug} />
      </div>
    </main>
  )
}
