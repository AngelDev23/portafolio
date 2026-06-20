import { notFound } from "next/navigation"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { getPostByIdForAdmin } from "@/lib/blog/queries"
import { BlogForm } from "../blog-form"
import { BlogPostAdminNav } from "./post-nav"

export const metadata = {
  title: "Editar post | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ id: string }>
}

export default async function EditBlogPostPage({ params }: Props) {
  await requireAcademyAdmin()
  const { id } = await params
  const post = await getPostByIdForAdmin(id)
  if (!post) notFound()

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <BlogPostAdminNav slug={post.slug} />

      <p className="mt-2 text-sm text-foreground/60">
        ID: <code className="rounded bg-foreground/10 px-1 text-[11px]">{post.id}</code>
      </p>

      <div className="mt-8">
        <BlogForm mode="edit" post={post} />
      </div>
    </main>
  )
}
