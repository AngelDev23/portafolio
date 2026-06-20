import type { Metadata } from "next"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { BreadcrumbJsonLd } from "@/lib/seo/jsonld"
import { getCategoryCounts, getPublishedPosts } from "@/lib/blog/queries"
import { BlogCard } from "@/components/academia/blog-card"
import { BlogHero } from "@/components/academia/blog-hero"
import { BlogFeatureCard } from "@/components/academia/blog-feature-card"
import { BlogSectionHeader } from "@/components/academia/blog-section-header"
import { BlogPullQuote } from "@/components/academia/blog-pull-quote"
import { BlogSidebar } from "@/components/academia/blog-sidebar"
import type { BlogPostListing } from "@/lib/blog/types"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/blog",
    title: "Blog — IA aplicada, releases, modelos y workflows · Pirinai Academy",
    description:
      "Cobertura curada de las últimas herramientas, modelos y workflows de IA. Análisis directo, sin humo. Lo que importa para tu negocio.",
  })
}

const SECTION_QUOTES = [
  {
    text: "No te enseñamos todas las herramientas del mercado. Te enseñamos las que importan.",
    author: "Manifiesto Pirinai",
  },
  {
    text: "Cada workflow que enseñamos lo hemos roto antes en producción.",
    author: "Manifiesto Pirinai",
  },
] as const

function groupByCategoryPreservingOrder(
  posts: BlogPostListing[],
): Array<{ category: string; posts: BlogPostListing[] }> {
  const map = new Map<string, BlogPostListing[]>()
  for (const p of posts) {
    if (!map.has(p.category)) map.set(p.category, [])
    map.get(p.category)!.push(p)
  }
  return [...map.entries()].map(([category, items]) => ({ category, posts: items }))
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-12 text-center">
      <p className="text-sm text-foreground/60">
        Todavía no hay posts publicados. Vuelve pronto.
      </p>
    </div>
  )
}

export default async function BlogIndexPage() {
  const [allPosts, categoryCounts] = await Promise.all([
    getPublishedPosts({ limit: 200 }),
    getCategoryCounts(),
  ])

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-24 sm:px-6 lg:px-8">
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />

      {/* Masthead estilo periódico */}
      <header className="mb-12 border-b border-foreground/10 pb-6 sm:mb-16 sm:pb-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Pirinai <span className="gradient-text">Blog</span>
          </h1>
          <div className="hidden text-right font-mono text-[10px] uppercase tracking-widest text-foreground/45 sm:block">
            <p>
              {new Intl.DateTimeFormat("es-ES", {
                weekday: "long",
                day: "numeric",
                month: "long",
              }).format(new Date())}
            </p>
            <p className="mt-0.5">EDICIÓN DIGITAL</p>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/65 sm:text-base">
          Lo que pasa en IA, explicado en directo. Filtrado por nicho. Sin
          ruido.
        </p>
      </header>

      {allPosts.length === 0 ? (
        <EmptyState />
      ) : (
        <BlogIndexBody posts={allPosts} categories={categoryCounts} />
      )}
    </main>
  )
}

function BlogIndexBody({
  posts,
  categories,
}: {
  posts: BlogPostListing[]
  categories: Array<{ category: string; count: number }>
}) {
  const [hero, ...rest] = posts
  const featureSlots = rest.slice(0, 2)
  const sidebarRecent = posts.slice(0, 6)

  const remaining = rest.slice(2)
  const grouped = groupByCategoryPreservingOrder(remaining)

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
      <div className="min-w-0">
        <BlogHero post={hero} />

        {featureSlots.length > 0 && (
          <section className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
            {featureSlots.map((post) => (
              <BlogFeatureCard key={post.id} post={post} />
            ))}
          </section>
        )}

        {remaining.length > 0 && (
          <BlogPullQuote author={SECTION_QUOTES[0].author}>
            {SECTION_QUOTES[0].text}
          </BlogPullQuote>
        )}

        {grouped.map(({ category, posts: catPosts }, index) => {
          const halfwayIdx = Math.floor(grouped.length / 2)
          const showSecondQuote =
            grouped.length >= 3 && index === halfwayIdx && index !== 0
          return (
            <section key={category}>
              <BlogSectionHeader
                index={index + 1}
                category={category}
                count={catPosts.length}
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {catPosts.slice(0, 6).map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
              {showSecondQuote && (
                <BlogPullQuote author={SECTION_QUOTES[1].author}>
                  {SECTION_QUOTES[1].text}
                </BlogPullQuote>
              )}
            </section>
          )
        })}
      </div>

      {/* Sidebar */}
      <div className="lg:max-w-[320px]">
        <BlogSidebar recent={sidebarRecent} categories={categories} />
      </div>
    </div>
  )
}
