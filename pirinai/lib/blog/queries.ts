import "server-only"

import { createAdminClient } from "@/lib/supabase/admin"
import type { BlogPost, BlogPostListing } from "./types"

const LISTING_COLUMNS =
  "id, slug, title, excerpt, cover_image_url, category, tags, is_paywalled, reading_time_min, author_name, author_avatar_url, published_at"

const FULL_COLUMNS = `id, slug, title, excerpt, content_md, content_html,
  cover_image_url, category, tags, is_paywalled, paywall_after_chars,
  reading_time_min, author_name, author_avatar_url, seo_title, seo_description,
  jsonld, status, published_at, created_at, updated_at`

/**
 * Listado de posts publicados ordenados por published_at desc.
 * Pensado para /blog index — devuelve solo columnas necesarias para la card.
 */
export async function getPublishedPosts(opts?: {
  limit?: number
  category?: string
}): Promise<BlogPostListing[]> {
  try {
    const supabase = createAdminClient()
    let query = supabase
      .from("blog_posts")
      .select(LISTING_COLUMNS)
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })

    if (opts?.category) query = query.eq("category", opts.category)
    if (opts?.limit) query = query.limit(opts.limit)

    const { data } = await query
    return (data ?? []) as unknown as BlogPostListing[]
  } catch (err) {
    console.error("[blog/queries] consulta fallida", err)
    return []
  }
}

/**
 * Trae un post completo por slug. Devuelve null si no existe o está en draft/
 * archived (lo respeta la policy RLS pero también lo confirmamos aquí).
 */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("blog_posts")
      .select(FULL_COLUMNS)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle()

    return (data ?? null) as unknown as BlogPost | null
  } catch (err) {
    console.error("[blog/queries] consulta fallida", err)
    return null
  }
}

/**
 * Conteo de posts publicados por categoría. Útil para el sidebar del blog
 * y para nav widgets que muestran "Modelos (12)".
 */
export async function getCategoryCounts(): Promise<
  Array<{ category: string; count: number }>
> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("blog_posts")
      .select("category")
      .eq("status", "published")
    if (!data) return []
    const counts: Record<string, number> = {}
    for (const row of data as Array<{ category: string }>) {
      counts[row.category] = (counts[row.category] ?? 0) + 1
    }
    return Object.entries(counts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
  } catch (err) {
    console.error("[blog/queries] consulta fallida", err)
    return []
  }
}

/**
 * Lista de posts publicados de la misma categoría que el post de referencia,
 * excluyendo el propio. Para sección "Posts relacionados" en /blog/[slug].
 */
export async function getRelatedPosts(
  category: string,
  excludeSlug: string,
  limit = 3,
): Promise<BlogPostListing[]> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("blog_posts")
      .select(LISTING_COLUMNS)
      .eq("status", "published")
      .eq("category", category)
      .neq("slug", excludeSlug)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(limit)
    return (data ?? []) as unknown as BlogPostListing[]
  } catch (err) {
    console.error("[blog/queries] consulta fallida", err)
    return []
  }
}

/** Para sitemap y rutas estáticas: lista de slugs publicados. */
export async function getPublishedSlugs(): Promise<
  Array<{ slug: string; updated_at: string }>
> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("blog_posts")
      .select("slug, updated_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })

    return data ?? []
  } catch (err) {
    console.error("[blog/queries] consulta fallida", err)
    return []
  }
}

/* ─── Admin (require requireAcademyAdmin antes de llamar) ─────────────── */

export async function getAllPostsForAdmin(): Promise<BlogPost[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("blog_posts")
    .select(FULL_COLUMNS)
    .order("updated_at", { ascending: false })
  return (data ?? []) as unknown as BlogPost[]
}

export async function getPostByIdForAdmin(
  id: string,
): Promise<BlogPost | null> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("blog_posts")
    .select(FULL_COLUMNS)
    .eq("id", id)
    .maybeSingle()
  return (data ?? null) as unknown as BlogPost | null
}
