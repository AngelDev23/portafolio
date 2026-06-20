import { requireAcademyAdmin } from "@/lib/academy-admin"
import { getAllPostsForAdmin } from "@/lib/blog/queries"
import { AdminBlogRow } from "./blog-row"
import { NewBlogPostButton } from "./new-post-button"

export const metadata = {
  title: "Blog | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

export default async function AdminBlogListPage() {
  await requireAcademyAdmin()
  const posts = await getAllPostsForAdmin()

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Blog
          </h1>
          <p className="mt-2 text-sm text-foreground/60">
            {posts.length} {posts.length === 1 ? "post" : "posts"} en total.
          </p>
        </div>
        <NewBlogPostButton />
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-foreground/[0.025] p-10 text-center text-sm text-foreground/60">
          Aún no hay posts. Crea el primero.
        </div>
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li key={post.id}>
              <AdminBlogRow post={post} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
