/**
 * Pull quote editorial intercalado entre secciones del blog index.
 * Tipografía display masiva con border-left de acento.
 */
export function BlogPullQuote({
  children,
  author,
}: {
  children: React.ReactNode
  author?: string
}) {
  return (
    <figure className="my-16 border-l-2 border-primary/50 pl-6 sm:pl-8">
      <blockquote className="text-balance text-2xl font-semibold leading-snug tracking-tight text-foreground sm:text-3xl lg:text-4xl">
        {children}
      </blockquote>
      {author && (
        <figcaption className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-foreground/55">
          — {author}
        </figcaption>
      )}
    </figure>
  )
}
