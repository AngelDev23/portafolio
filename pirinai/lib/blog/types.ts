export type BlogStatus = "draft" | "published" | "archived"

export type BlogPost = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content_md: string
  content_html: string | null
  cover_image_url: string | null
  category: string
  tags: string[]
  is_paywalled: boolean
  paywall_after_chars: number
  reading_time_min: number | null
  author_name: string | null
  author_avatar_url: string | null
  seo_title: string | null
  seo_description: string | null
  jsonld: Record<string, unknown> | null
  status: BlogStatus
  published_at: string | null
  created_at: string
  updated_at: string
}

/** Versión "ligera" usada en listings — sin content_md/html para evitar
 * pasar payload pesado al cliente. */
export type BlogPostListing = Pick<
  BlogPost,
  | "id"
  | "slug"
  | "title"
  | "excerpt"
  | "cover_image_url"
  | "category"
  | "tags"
  | "is_paywalled"
  | "reading_time_min"
  | "author_name"
  | "author_avatar_url"
  | "published_at"
>

export type BlogAccessLevel = "none" | "preview" | "full"

export const BLOG_CATEGORIES = [
  { slug: "herramientas", label: "Herramientas" },
  { slug: "modelos", label: "Modelos" },
  { slug: "workflows", label: "Workflows" },
  { slug: "releases", label: "Releases" },
  { slug: "investigacion", label: "Investigación" },
  { slug: "general", label: "General" },
] as const

export type BlogCategorySlug = (typeof BLOG_CATEGORIES)[number]["slug"]
