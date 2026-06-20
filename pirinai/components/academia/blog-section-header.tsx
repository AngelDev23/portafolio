import { BLOG_CATEGORIES } from "@/lib/blog/types"

function categoryLabel(slug: string): string {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug
}

/**
 * Separador editorial entre secciones de categorías en /blog.
 * Diseño: rule horizontal con número de sección + nombre de categoría,
 * estilo periódico moderno (≡ The Information, ≡ Linear blog).
 */
export function BlogSectionHeader({
  index,
  category,
  count,
}: {
  index: number
  category: string
  count?: number
}) {
  const num = String(index).padStart(2, "0")
  return (
    <div className="mt-20 mb-10 flex items-baseline gap-4 border-t border-foreground/10 pt-8">
      <span className="font-mono text-xs font-bold tracking-widest text-foreground/40">
        {num}
      </span>
      <h2 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {categoryLabel(category)}
      </h2>
      {typeof count === "number" && (
        <span className="ml-auto font-mono text-xs text-foreground/45">
          {count} {count === 1 ? "POST" : "POSTS"}
        </span>
      )}
    </div>
  )
}
