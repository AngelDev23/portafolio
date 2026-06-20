"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import {
  createBlogPost,
  deleteBlogPost,
  updateBlogPost,
} from "./actions"
import { BLOG_CATEGORIES, type BlogPost } from "@/lib/blog/types"

type Props = {
  mode: "create" | "edit"
  post?: BlogPost
}

const LABEL = "text-xs font-semibold uppercase tracking-wider text-foreground/60"
const INPUT =
  "w-full rounded-xl border border-white/10 bg-foreground/[0.04] px-4 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"

export function BlogForm({ mode, post }: Props) {
  const isEdit = mode === "edit" && !!post
  const action = isEdit ? updateBlogPost : createBlogPost
  const [showDelete, setShowDelete] = useState(false)

  return (
    <form action={action} className="space-y-6" encType="multipart/form-data">
      {isEdit && (
        <>
          <input type="hidden" name="id" value={post.id} />
          <input
            type="hidden"
            name="current_cover_image_url"
            value={post.cover_image_url ?? ""}
          />
          <input
            type="hidden"
            name="previous_status"
            value={post.status}
          />
          <input
            type="hidden"
            name="current_published_at"
            value={post.published_at ?? ""}
          />
        </>
      )}

      {/* Title + slug */}
      <div className="grid gap-4 sm:grid-cols-[1fr_280px]">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Título *</span>
          <input
            type="text"
            name="title"
            defaultValue={post?.title}
            required
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Slug {isEdit ? "*" : "(auto desde título)"}</span>
          <input
            type="text"
            name="slug"
            defaultValue={post?.slug}
            required={isEdit}
            placeholder="mi-post-genial"
            className={INPUT}
          />
        </label>
      </div>

      {/* Excerpt */}
      <label className="flex flex-col gap-2">
        <span className={LABEL}>Excerpt (resumen 1-2 líneas para listing + OG)</span>
        <textarea
          name="excerpt"
          rows={2}
          defaultValue={post?.excerpt ?? ""}
          className={INPUT}
        />
      </label>

      {/* Cover */}
      <div className="space-y-2">
        <span className={LABEL}>Cover image</span>
        {post?.cover_image_url && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={post.cover_image_url}
            alt=""
            className="aspect-[16/9] w-full max-w-md rounded-lg border border-white/10 object-cover"
          />
        )}
        <input
          type="file"
          name="coverImageFile"
          accept="image/*"
          className="block w-full text-sm text-foreground/70 file:mr-4 file:rounded-lg file:border-0 file:bg-foreground/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-foreground/80 hover:file:bg-foreground/15"
        />
      </div>

      {/* Category + tags */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Categoría</span>
          <select
            name="category"
            defaultValue={post?.category ?? "general"}
            className={INPUT}
          >
            {BLOG_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Tags (separados por coma)</span>
          <input
            type="text"
            name="tags"
            defaultValue={(post?.tags ?? []).join(", ")}
            placeholder="claude, anthropic, mcp"
            className={INPUT}
          />
        </label>
      </div>

      {/* Author */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Author name</span>
          <input
            type="text"
            name="author_name"
            defaultValue={post?.author_name ?? ""}
            placeholder="Tu nombre"
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Author avatar URL</span>
          <input
            type="url"
            name="author_avatar_url"
            defaultValue={post?.author_avatar_url ?? ""}
            placeholder="https://..."
            className={INPUT}
          />
        </label>
      </div>

      {/* Content */}
      <label className="flex flex-col gap-2">
        <span className={LABEL}>Contenido (markdown) *</span>
        <textarea
          name="content_md"
          rows={22}
          required
          defaultValue={post?.content_md}
          placeholder="# Encabezado&#10;&#10;Soporta **bold**, _italics_, `code`, ```bloques```, listas, tablas, etc."
          className={`${INPUT} font-mono text-sm leading-relaxed`}
        />
      </label>

      {/* Paywall config */}
      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-foreground/[0.025] p-3">
          <input
            type="checkbox"
            name="is_paywalled"
            defaultChecked={post?.is_paywalled ?? true}
            className="size-4 rounded border-white/20 bg-foreground/10 accent-primary"
          />
          <span className="text-sm text-foreground/80">Paywall activado</span>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Caracteres preview (default 1500 ≈ 250 palabras)</span>
          <input
            type="number"
            name="paywall_after_chars"
            min={200}
            defaultValue={post?.paywall_after_chars ?? 1500}
            className={INPUT}
          />
        </label>
      </div>

      {/* SEO overrides */}
      <details className="rounded-xl border border-white/10 bg-foreground/[0.025] p-4">
        <summary className="cursor-pointer text-sm font-semibold text-foreground/80">
          SEO overrides (opcional)
        </summary>
        <div className="mt-4 space-y-4">
          <label className="flex flex-col gap-2">
            <span className={LABEL}>SEO title</span>
            <input
              type="text"
              name="seo_title"
              defaultValue={post?.seo_title ?? ""}
              placeholder="Si está vacío usa el título normal"
              className={INPUT}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>SEO description</span>
            <textarea
              name="seo_description"
              rows={2}
              defaultValue={post?.seo_description ?? ""}
              placeholder="Si está vacío usa el excerpt"
              className={INPUT}
            />
          </label>
        </div>
      </details>

      {/* Status + actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <label className="flex items-center gap-3">
          <span className={LABEL}>Status</span>
          <select
            name="status"
            defaultValue={post?.status ?? "draft"}
            className={INPUT}
          >
            <option value="draft">Borrador</option>
            <option value="published">Publicado</option>
            <option value="archived">Archivado</option>
          </select>
        </label>
        <div className="flex items-center gap-3">
          {isEdit && (
            <button
              type="button"
              onClick={() => setShowDelete((s) => !s)}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/15"
            >
              <Trash2 className="size-4" />
              Borrar
            </button>
          )}
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-primary to-accent px-6 py-2.5 text-sm font-semibold text-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
          >
            {isEdit ? "Guardar" : "Crear post"}
          </button>
        </div>
      </div>

      {isEdit && showDelete && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
          <p className="text-sm text-rose-200">
            ¿Borrar este post para siempre? Esta acción no se puede deshacer.
          </p>
          <form action={deleteBlogPost} className="mt-3 flex items-center gap-3">
            <input type="hidden" name="id" value={post.id} />
            <button
              type="submit"
              className="rounded-xl bg-rose-500/80 px-4 py-2 text-sm font-semibold text-foreground hover:bg-rose-500"
            >
              Sí, bórralo
            </button>
            <button
              type="button"
              onClick={() => setShowDelete(false)}
              className="text-xs text-foreground/60 hover:text-foreground"
            >
              Cancelar
            </button>
          </form>
        </div>
      )}
    </form>
  )
}
