import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { BlogForm } from "../blog-form"

export const metadata = {
  title: "Nuevo post | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

export default async function NewBlogPostPage() {
  await requireAcademyAdmin()
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/academia-site/admin/blog"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground sm:text-[10px]"
      >
        <ArrowLeft className="size-4" />
        Volver al listado
      </Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground">
        Nuevo post
      </h1>
      <p className="mt-2 text-sm text-foreground/60">
        Escribe en markdown. Se renderiza a HTML automáticamente al guardar.
      </p>
      <div className="mt-8">
        <BlogForm mode="create" />
      </div>
    </main>
  )
}
