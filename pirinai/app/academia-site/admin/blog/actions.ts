"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { put } from "@vercel/blob"

import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  estimateReadingTime,
  renderMarkdown,
} from "@/lib/blog/markdown"
import { BLOG_CATEGORIES, type BlogStatus } from "@/lib/blog/types"
import { getAcademiaPublicOrigin } from "@/lib/academia/canonical"
import { pingIndexNow } from "@/lib/seo/indexnow"

const VALID_CATEGORIES = BLOG_CATEGORIES.map((c) => c.slug) as readonly string[]

function readRequiredString(fd: FormData, key: string): string {
  const v = fd.get(key)
  if (typeof v !== "string" || !v.trim()) {
    throw new Error(`Falta el campo ${key}`)
  }
  return v.trim()
}

function optStr(fd: FormData, key: string): string | null {
  const v = fd.get(key)
  if (typeof v !== "string") return null
  const t = v.trim()
  return t ? t : null
}

function optInt(fd: FormData, key: string, fallback: number | null = null): number | null {
  const v = fd.get(key)
  if (typeof v !== "string" || !v.trim()) return fallback
  const n = Number(v)
  return Number.isFinite(n) ? Math.round(n) : fallback
}

function bool(fd: FormData, key: string): boolean {
  const v = fd.get(key)
  return v === "on" || v === "true"
}

function readStatus(fd: FormData): BlogStatus {
  const s = optStr(fd, "status") ?? "draft"
  if (s !== "draft" && s !== "published" && s !== "archived") return "draft"
  return s
}

function readCategory(fd: FormData): string {
  const c = optStr(fd, "category") ?? "general"
  return VALID_CATEGORIES.includes(c) ? c : "general"
}

function readTags(fd: FormData): string[] {
  const raw = optStr(fd, "tags") ?? ""
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 20)
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

async function uploadCover(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
  const { url } = await put(`blog/covers/${Date.now()}-${safeName}`, file, {
    access: "public",
    contentType: file.type,
  })
  return url
}

/**
 * Dispara IndexNow cuando el post acaba publicado. Se llama después del
 * INSERT/UPDATE — no bloquea (fire-and-forget). Solo ping si el post
 * está en status='published'; los drafts no se notifican al índice.
 */
function maybePingIndexNow(status: string, slug: string) {
  if (status !== "published") return
  const origin = getAcademiaPublicOrigin()
  pingIndexNow([
    `${origin}/blog/${slug}`,
    `${origin}/blog`,
  ])
}

function refresh(slug?: string) {
  revalidatePath("/admin/blog")
  revalidatePath("/academia-site/admin/blog")
  revalidatePath("/blog")
  revalidatePath("/academia-site/blog")
  // Feeds — al publicar desde admin invalidamos al instante en lugar de
  // esperar los 600s del revalidate. Los inserts del agente externo siguen
  // con el lag natural de 10 min (no hay forma de notificarles sin webhook).
  revalidatePath("/blog/rss.xml")
  revalidatePath("/academia-site/blog/rss.xml")
  revalidatePath("/blog/feed.json")
  revalidatePath("/academia-site/blog/feed.json")
  // Sitemap también — los posts pueden aparecer/desaparecer.
  revalidatePath("/sitemap.xml")
  if (slug) {
    revalidatePath(`/blog/${slug}`)
    revalidatePath(`/academia-site/blog/${slug}`)
  }
}

/* ─── Create ───────────────────────────────────────────────────────────── */

export async function createBlogPost(formData: FormData) {
  await requireAcademyAdmin()

  const title = readRequiredString(formData, "title")
  const slugInput = optStr(formData, "slug")
  const slug = slugify(slugInput ?? title)
  if (!slug) throw new Error("No se pudo generar un slug válido")

  const contentMd = readRequiredString(formData, "content_md")

  const coverFile = formData.get("coverImageFile")
  let coverUrl: string | null = null
  if (coverFile instanceof File && coverFile.size > 0) {
    coverUrl = await uploadCover(coverFile)
  }

  const status = readStatus(formData)
  const publishedAt =
    status === "published" ? new Date().toISOString() : null

  const contentHtml = await renderMarkdown(contentMd)
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("blog_posts")
    .insert({
      slug,
      title,
      excerpt: optStr(formData, "excerpt"),
      content_md: contentMd,
      content_html: contentHtml,
      cover_image_url: coverUrl,
      category: readCategory(formData),
      tags: readTags(formData),
      is_paywalled: bool(formData, "is_paywalled"),
      paywall_after_chars: optInt(formData, "paywall_after_chars", 1500) ?? 1500,
      reading_time_min: estimateReadingTime(contentMd),
      author_name: optStr(formData, "author_name"),
      author_avatar_url: optStr(formData, "author_avatar_url"),
      seo_title: optStr(formData, "seo_title"),
      seo_description: optStr(formData, "seo_description"),
      status,
      published_at: publishedAt,
    })
    .select("id, slug")
    .single()

  if (error) throw new Error(`No se pudo crear el post: ${error.message}`)

  refresh(data?.slug)
  if (data?.slug) maybePingIndexNow(status, data.slug)
  redirect(`/academia-site/admin/blog/${data!.id}`)
}

/* ─── Update ───────────────────────────────────────────────────────────── */

export async function updateBlogPost(formData: FormData) {
  await requireAcademyAdmin()

  const id = readRequiredString(formData, "id")
  const title = readRequiredString(formData, "title")
  const slug = slugify(readRequiredString(formData, "slug"))
  if (!slug) throw new Error("Slug inválido")

  const contentMd = readRequiredString(formData, "content_md")

  const coverFile = formData.get("coverImageFile")
  let coverUrl = optStr(formData, "current_cover_image_url")
  if (coverFile instanceof File && coverFile.size > 0) {
    coverUrl = await uploadCover(coverFile)
  }

  const status = readStatus(formData)
  const previousStatus = optStr(formData, "previous_status")
  // Si pasa a published por primera vez, ponemos published_at = now.
  // Si ya estaba published, conservamos el original (lo manda el form).
  const publishedAtRaw = optStr(formData, "current_published_at")
  const publishedAt =
    status === "published"
      ? previousStatus === "published" && publishedAtRaw
        ? publishedAtRaw
        : new Date().toISOString()
      : null

  const contentHtml = await renderMarkdown(contentMd)
  const supabase = createAdminClient()
  const { error } = await supabase
    .from("blog_posts")
    .update({
      slug,
      title,
      excerpt: optStr(formData, "excerpt"),
      content_md: contentMd,
      content_html: contentHtml,
      cover_image_url: coverUrl,
      category: readCategory(formData),
      tags: readTags(formData),
      is_paywalled: bool(formData, "is_paywalled"),
      paywall_after_chars: optInt(formData, "paywall_after_chars", 1500) ?? 1500,
      reading_time_min: estimateReadingTime(contentMd),
      author_name: optStr(formData, "author_name"),
      author_avatar_url: optStr(formData, "author_avatar_url"),
      seo_title: optStr(formData, "seo_title"),
      seo_description: optStr(formData, "seo_description"),
      status,
      published_at: publishedAt,
    })
    .eq("id", id)

  if (error) throw new Error(`No se pudo guardar el post: ${error.message}`)

  refresh(slug)
  maybePingIndexNow(status, slug)
}

/* ─── Delete ───────────────────────────────────────────────────────────── */

export async function deleteBlogPost(formData: FormData) {
  await requireAcademyAdmin()
  const id = readRequiredString(formData, "id")
  const supabase = createAdminClient()
  const { error } = await supabase.from("blog_posts").delete().eq("id", id)
  if (error) throw new Error(`No se pudo borrar: ${error.message}`)
  refresh()
  redirect("/academia-site/admin/blog")
}
