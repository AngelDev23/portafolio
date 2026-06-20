"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { createTool, deleteTool, updateTool } from "./actions"
import type { AcademyTool } from "@/lib/tools/types"

type Props = {
  mode: "create" | "edit"
  tool?: AcademyTool
}

const LABEL = "text-xs font-semibold uppercase tracking-wider text-foreground/60"
const INPUT =
  "w-full rounded-xl border border-white/10 bg-foreground/[0.04] px-4 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"

const CATEGORIES = [
  "inmobiliarias",
  "pymes",
  "marketing",
  "virales",
  "apps",
  "general",
] as const

export function ToolForm({ mode, tool }: Props) {
  const isEdit = mode === "edit" && !!tool
  const action = isEdit ? updateTool : createTool
  const [showDelete, setShowDelete] = useState(false)

  return (
    <form action={action} className="space-y-6">
      {isEdit && (
        <>
          <input type="hidden" name="id" value={tool.id} />
          <input type="hidden" name="previous_slug" value={tool.slug} />
        </>
      )}

      <div className="grid gap-4 sm:grid-cols-[1fr_280px]">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Nombre *</span>
          <input
            type="text"
            name="name"
            defaultValue={tool?.name}
            required
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Slug {isEdit ? "*" : "(auto desde nombre)"}</span>
          <input
            type="text"
            name="slug"
            defaultValue={tool?.slug}
            required={isEdit}
            placeholder="transiciones-inmobiliarias"
            className={INPUT}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Categoría</span>
          <select
            name="category"
            defaultValue={tool?.category ?? "inmobiliarias"}
            className={INPUT}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Sort order</span>
          <input
            type="number"
            name="sort_order"
            defaultValue={tool?.sort_order ?? 100}
            className={INPUT}
          />
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className={LABEL}>Descripción corta (1 línea para listing)</span>
        <input
          type="text"
          name="short_description"
          defaultValue={tool?.short_description ?? ""}
          className={INPUT}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className={LABEL}>Descripción larga (markdown para detail)</span>
        <textarea
          name="long_description"
          rows={6}
          defaultValue={tool?.long_description ?? ""}
          className={`${INPUT} font-mono text-sm leading-relaxed`}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className={LABEL}>Hero image URL (opcional)</span>
        <input
          type="url"
          name="hero_image_url"
          defaultValue={tool?.hero_image_url ?? ""}
          placeholder="https://..."
          className={INPUT}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Required plan (opcional)</span>
          <input
            type="text"
            name="required_plan"
            defaultValue={tool?.required_plan ?? ""}
            placeholder="lifetime / monthly / vacío = cualquiera"
            className={INPUT}
          />
        </label>
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-foreground/[0.025] px-4">
          <input
            type="checkbox"
            name="is_public_visible"
            defaultChecked={tool?.is_public_visible ?? false}
            className="size-4 rounded border-white/20 bg-foreground/10 accent-primary"
          />
          <span className="text-sm text-foreground/80">
            Visible en showcase público
          </span>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <label className="flex items-center gap-3">
          <span className={LABEL}>Status</span>
          <select
            name="status"
            defaultValue={tool?.status ?? "live"}
            className={INPUT}
          >
            <option value="live">Live</option>
            <option value="beta">Beta</option>
            <option value="coming-soon">Coming soon</option>
            <option value="archived">Archived</option>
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
              Borrar tool
            </button>
          )}
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-primary to-accent px-6 py-2.5 text-sm font-semibold text-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
          >
            {isEdit ? "Guardar" : "Crear tool"}
          </button>
        </div>
      </div>

      {isEdit && showDelete && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
          <p className="text-sm text-rose-200">
            ¿Borrar esta tool y TODOS sus presets? No se puede deshacer.
          </p>
          <form action={deleteTool} className="mt-3 flex items-center gap-3">
            <input type="hidden" name="id" value={tool.id} />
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
