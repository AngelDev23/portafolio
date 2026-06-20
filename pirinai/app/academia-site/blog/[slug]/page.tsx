import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Calendar, Clock, Lock } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { isAdmin } from "@/lib/academy-admin"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { BreadcrumbJsonLd, getJsonLdOverride } from "@/lib/seo/jsonld"
import { getPostBySlug, getRelatedPosts } from "@/lib/blog/queries"
import { userHasFullBlogAccess } from "@/lib/blog/access"
import {
  getLockedHtml,
  PAYWALL_GRACE_CHARS,
  renderMarkdown,
  truncateHtml,
} from "@/lib/blog/markdown"
import { BLOG_CATEGORIES } from "@/lib/blog/types"
import { BlogPaywall } from "@/components/academia/blog-paywall"
import { RelatedPosts } from "@/components/academia/related-posts"
import { MermaidLoader } from "@/components/blog/mermaid-loader"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import { DevLabel } from "@/components/dev-label"

type Props = {
  params: Promise<{ slug: string }>
}

function categoryLabel(slug: string): string {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug
}

function formatDate(iso: string | null): string {
  if (!iso) return ""
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso))
  } catch {
    return ""
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) {
    return buildAcademiaMetadata({
      path: `/blog/${slug}`,
      title: "Post no encontrado — Pirinai Academy Blog",
      description: "El artículo que buscas ya no está disponible.",
      noindex: true,
    })
  }
  return buildAcademiaMetadata({
    path: `/blog/${slug}`,
    title: post.seo_title ?? `${post.title} · Pirinai Academy`,
    description:
      post.seo_description ??
      post.excerpt ??
      `Artículo sobre ${categoryLabel(post.category)} en el blog de Pirinai Academy.`,
    ogImage: post.cover_image_url ?? undefined,
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const hasFullAccess = await userHasFullBlogAccess(user?.id ?? null)
  const viewingAsAdmin = await isAdmin(user?.id ?? null)

  // Siempre re-render desde content_md. ISR cachea el resultado, así que
  // el coste de Shiki/mermaid solo lo paga la primera request tras
  // invalidación — y esto evita ver código con tema viejo si se cambió
  // el renderer (Shiki dark → light, por ejemplo).
  const fullHtml = await renderMarkdown(post.content_md)
  const showPaywall = post.is_paywalled && !hasFullAccess
  // Cuota oficial + gracia → el preview se extiende unos párrafos extra
  // después del cutoff configurado, dándole espacio natural al artículo
  // antes del paywall. Ambos cálculos (visible / locked) usan el mismo
  // punto para no duplicar contenido.
  const effectiveCut = post.paywall_after_chars + PAYWALL_GRACE_CHARS
  const visibleHtml = showPaywall
    ? truncateHtml(fullHtml, effectiveCut)
    : fullHtml
  // Cuando hay paywall, renderizamos el resto del HTML debajo, blureado
  // por el overlay del paywall (backdrop-filter). El usuario "ve" que hay
  // más contenido aunque no lo pueda leer.
  const lockedHtml = showPaywall ? getLockedHtml(fullHtml, effectiveCut) : ""

  const origin = getAcademiaPublicOrigin()
  const path = `/blog/${post.slug}`
  const [overrideJsonLd, relatedPosts] = await Promise.all([
    getJsonLdOverride(path),
    getRelatedPosts(post.category, post.slug, 3),
  ])

  return (
    <article
      className={`relative mx-auto max-w-5xl px-4 sm:px-6 ${
        showPaywall ? "" : "pb-24"
      }`}
    >
      <DevLabel name="BlogSlugArticle" position="tr" />
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path },
        ]}
      />

      {overrideJsonLd ?? (
        <script
          type="application/ld+json"
          id="ld-article"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "NewsArticle",
              mainEntityOfPage: { "@type": "WebPage", "@id": `${origin}${path}` },
              headline: post.title,
              description: post.excerpt ?? undefined,
              image: post.cover_image_url ?? undefined,
              datePublished: post.published_at ?? post.created_at,
              dateModified: post.updated_at,
              author: {
                "@type": "Person",
                name: post.author_name ?? "Pirinai Academy",
              },
              publisher: {
                "@type": "Organization",
                "@id": `${origin}/#organization`,
                name: "Pirinai Academy",
              },
              isAccessibleForFree: !post.is_paywalled,
              ...(post.is_paywalled
                ? {
                    hasPart: {
                      "@type": "WebPageElement",
                      isAccessibleForFree: false,
                      cssSelector: ".paywall-locked",
                    },
                  }
                : {}),
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}

      {/* Zona oscura: back link + admin badge (queda por encima del paper) */}
      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-3">
        <DevLabel name="BlogSlugTopBar" position="bl" />
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground sm:text-xs"
        >
          <ArrowLeft className="size-4" />
          Volver al blog
        </Link>
        {viewingAsAdmin && post.is_paywalled && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300"
            title="Eres admin — paywall ignorado, ves el contenido completo"
          >
            <span className="size-1.5 rounded-full bg-cyan-300 animate-pulse" />
            Vista admin
          </span>
        )}
      </div>

      {/* PAPER: el article body vive aquí. Cuando hay paywall, el paper
          extiende hasta el footer (sin padding-bottom, sin redondeo
          inferior) y contiene la zona del paywall dentro. */}
      <div
        className={`blog-paper relative ${
          showPaywall ? "blog-paper-with-paywall" : ""
        }`}
      >
        <DevLabel name="BlogPaper" position="tr" />
        <header className="blog-paper-header relative">
          <DevLabel name="BlogPaperHeader" position="tl" />
          <div className="blog-paper-eyebrow">
            <span className="accent">{categoryLabel(post.category)}</span>
            {post.published_at && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="size-3" aria-hidden />
                  {formatDate(post.published_at)}
                </span>
              </>
            )}
            {post.is_paywalled && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <Lock className="size-2.5" />
                  Premium
                </span>
              </>
            )}
          </div>

          <h1 className="blog-paper-title relative">
            <DevLabel name="BlogPaperTitle" position="tr" />
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="blog-paper-excerpt">{post.excerpt}</p>
          )}

          <div className="blog-paper-byline relative">
            <DevLabel name="BlogPaperByline" position="tr" />
            {post.author_name && (
              <span className="inline-flex items-center gap-2">
                {post.author_avatar_url && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={post.author_avatar_url}
                    alt={post.author_name}
                    className="size-6 rounded-full object-cover"
                  />
                )}
                <strong>{post.author_name}</strong>
              </span>
            )}
            {post.reading_time_min ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden />
                {post.reading_time_min} min de lectura
              </span>
            ) : null}
          </div>
        </header>

        {post.cover_image_url && (
          <figure className="blog-paper-cover relative">
            <DevLabel name="BlogPaperCover" position="tr" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover_image_url} alt={post.title} />
          </figure>
        )}

        <div className="relative">
          <DevLabel name="BlogProse" position="tr" />
          <div
            className={`blog-prose mt-10 ${showPaywall ? "paywall-locked" : ""}`}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: visibleHtml }}
          />
        </div>

        {/* Paywall: el componente ya integra el cliffhanger + el paywall
            galáctico en un solo bloque (.paywall-locked). Es el último
            elemento del paper — después solo viene el Footer (pegado via
            CSS :has() en globals). */}
        {showPaywall && (
          <BlogPaywall postSlug={post.slug} lockedHtml={lockedHtml} />
        )}
      </div>

      {/* Related posts solo si NO hay paywall — cuando está activo, la pared
          galáctica tapa la página hasta el footer y los related teasers debajo
          solo confundirían. */}
      {!showPaywall && (
        <div className="relative">
          <DevLabel name="BlogRelatedPostsWrapper" position="tl" />
          <RelatedPosts posts={relatedPosts} />
        </div>
      )}

      <MermaidLoader />
    </article>
  )
}
