import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { ToolForm } from "../tool-form"

export const metadata = {
  title: "Nueva tool | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

export default async function NewToolPage() {
  await requireAcademyAdmin()

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/academia-site/admin/tools"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Volver al listado
      </Link>

      <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground">
        Nueva tool
      </h1>
      <p className="mt-2 text-sm text-foreground/60">
        Después de crearla podrás añadir presets dentro.
      </p>

      <div className="mt-8">
        <ToolForm mode="create" />
      </div>
    </main>
  )
}
