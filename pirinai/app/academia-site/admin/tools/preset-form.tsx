"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Loader2, Sparkles, Trash2, Upload } from "lucide-react"
import { upload } from "@vercel/blob/client"
import { compressVideo, formatBytes } from "@/lib/blob/compress-video"
import { createPreset, deletePreset, updatePreset } from "./actions"
import type { ToolPreset } from "@/lib/tools/types"

type Props = {
  mode: "create" | "edit"
  toolSlug: string
  preset?: ToolPreset
}

const LABEL = "text-xs font-semibold uppercase tracking-wider text-foreground/60"
const INPUT =
  "w-full rounded-xl border border-white/10 bg-foreground/[0.04] px-4 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"

const COMPRESS_THRESHOLD = 5 * 1024 * 1024 // 5MB

type UploadPhase =
  | { kind: "idle" }
  | { kind: "compressing"; percent: number }
  | { kind: "uploading" }

export function PresetForm({ mode, toolSlug, preset }: Props) {
  const isEdit = mode === "edit" && !!preset
  const action = isEdit ? updatePreset : createPreset

  const [videoUrl, setVideoUrl] = useState(preset?.example_video_url ?? "")
  const [imageUrl, setImageUrl] = useState(preset?.example_image_url ?? "")
  const [thumbUrl, setThumbUrl] = useState(preset?.thumbnail_url ?? "")
  const [showDelete, setShowDelete] = useState(false)

  return (
    <form action={action} className="space-y-6">
      {isEdit && (
        <>
          <input type="hidden" name="id" value={preset.id} />
          <input type="hidden" name="previous_slug" value={preset.slug} />
        </>
      )}
      <input type="hidden" name="tool_slug" value={toolSlug} />
      <input type="hidden" name="example_video_url" value={videoUrl} />
      <input type="hidden" name="example_image_url" value={imageUrl} />
      <input type="hidden" name="thumbnail_url" value={thumbUrl} />

      <div className="grid gap-4 sm:grid-cols-[1fr_280px]">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Nombre *</span>
          <input
            type="text"
            name="name"
            defaultValue={preset?.name}
            required
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Slug {isEdit ? "*" : "(auto)"}</span>
          <input
            type="text"
            name="slug"
            defaultValue={preset?.slug}
            required={isEdit}
            placeholder="cerradura-cocina"
            className={INPUT}
          />
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className={LABEL}>Descripción corta (1 línea para card)</span>
        <input
          type="text"
          name="short_description"
          defaultValue={preset?.short_description ?? ""}
          className={INPUT}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className={LABEL}>Descripción larga (markdown — para qué + input ideal)</span>
        <textarea
          name="long_description"
          rows={8}
          defaultValue={preset?.long_description ?? ""}
          placeholder={"## Para qué\n...\n\n## Input ideal\n- Foto 1: ..."}
          className={`${INPUT} font-mono text-sm leading-relaxed`}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className={LABEL}>
          Prompt template (solo presets de 1 prompt — los multi-paso usan el
          prompt de cada paso, deja esto vacío)
        </span>
        <textarea
          name="prompt_template"
          rows={5}
          defaultValue={preset?.prompt_template}
          className={`${INPUT} font-mono text-sm leading-relaxed`}
        />
      </label>

      {/* Media uploads */}
      <div className="grid gap-4 lg:grid-cols-2">
        <MediaUploader
          label="Vídeo de ejemplo (output del preset)"
          kind="video"
          toolSlug={toolSlug}
          presetSlug={preset?.slug ?? "new"}
          value={videoUrl}
          onChange={setVideoUrl}
        />
        <MediaUploader
          label="Imagen ejemplo / fallback"
          kind="image"
          toolSlug={toolSlug}
          presetSlug={preset?.slug ?? "new"}
          value={imageUrl}
          onChange={setImageUrl}
        />
      </div>

      <MediaUploader
        label="Thumbnail (opcional, override del card)"
        kind="image"
        toolSlug={toolSlug}
        presetSlug={preset?.slug ?? "new"}
        value={thumbUrl}
        onChange={setThumbUrl}
      />

      {/* Mode + output + config */}
      <div className="grid gap-4 sm:grid-cols-4">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Output</span>
          <select
            name="output_type"
            defaultValue={preset?.output_type ?? "video"}
            className={INPUT}
          >
            <option value="video">Vídeo</option>
            <option value="image">Imagen</option>
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Modo</span>
          <select
            name="mode"
            defaultValue={preset?.mode ?? "prompt_only"}
            className={INPUT}
          >
            <option value="prompt_only">Solo prompt</option>
            <option value="generate">Generación</option>
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Tool externo</span>
          <input
            type="text"
            name="external_tool_hint"
            defaultValue={preset?.external_tool_hint ?? "Higgsfield"}
            placeholder="Higgsfield / Kling / Runway"
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Coste (créditos)</span>
          <input
            type="number"
            name="credit_cost"
            min={0}
            defaultValue={preset?.credit_cost ?? 1}
            className={INPUT}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Duración (s)</span>
          <input
            type="number"
            name="duration_seconds"
            min={1}
            defaultValue={preset?.duration_seconds ?? 5}
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Aspect ratio</span>
          <select
            name="aspect_ratio"
            defaultValue={preset?.aspect_ratio ?? "9:16"}
            className={INPUT}
          >
            <option value="9:16">9:16 (vertical)</option>
            <option value="16:9">16:9 (horizontal)</option>
            <option value="1:1">1:1 (cuadrado)</option>
            <option value="4:5">4:5</option>
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Intensidad</span>
          <select
            name="motion_intensity"
            defaultValue={preset?.motion_intensity ?? "medium"}
            className={INPUT}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Sort order</span>
          <input
            type="number"
            name="sort_order"
            defaultValue={preset?.sort_order ?? 100}
            className={INPUT}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Input count (cuántas imágenes pide el preset)</span>
          <input
            type="number"
            name="input_count"
            min={0}
            max={4}
            defaultValue={preset?.input_count ?? 1}
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Input labels (coma)</span>
          <input
            type="text"
            name="input_labels"
            defaultValue={(preset?.input_labels ?? []).join(", ")}
            placeholder="Cerradura, Cocina destino"
            className={INPUT}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <label className="flex items-center gap-3">
          <span className={LABEL}>Status</span>
          <select
            name="status"
            defaultValue={preset?.status ?? "live"}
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
              Borrar preset
            </button>
          )}
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-primary to-accent px-6 py-2.5 text-sm font-semibold text-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
          >
            {isEdit ? "Guardar" : "Crear preset"}
          </button>
        </div>
      </div>

      {isEdit && showDelete && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
          <p className="text-sm text-rose-200">
            ¿Borrar este preset? No se puede deshacer.
          </p>
          {/* Sin <form> anidado (HTML inválido → el navegador lo descarta y
              "Sí, bórralo" acababa enviando el form externo = updatePreset).
              formAction sobreescribe el action del form y envía sus campos
              ocultos id + tool_slug a deletePreset; formNoValidate evita que
              required (p.ej. nombre/slug) bloquee el borrado. */}
          <div className="mt-3 flex items-center gap-3">
            <button
              type="submit"
              formAction={deletePreset}
              formNoValidate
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
          </div>
        </div>
      )}

    </form>
  )
}

function MediaUploader({
  label,
  kind,
  toolSlug,
  presetSlug,
  value,
  onChange,
}: {
  label: string
  kind: "video" | "image"
  toolSlug: string
  presetSlug: string
  value: string
  onChange: (url: string) => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const [phase, setPhase] = useState<UploadPhase>({ kind: "idle" })
  const [error, setError] = useState<string | null>(null)
  const [shouldCompress, setShouldCompress] = useState(false)
  const [stats, setStats] = useState<{ before: number; after: number } | null>(
    null,
  )

  useEffect(() => {
    setError(null)
    setStats(null)
    if (!file) return
    if (kind === "video" && file.size > COMPRESS_THRESHOLD) {
      setShouldCompress(true)
    } else {
      setShouldCompress(false)
    }
  }, [file, kind])

  async function handleUpload() {
    if (!file) return
    setError(null)
    try {
      let toUpload: File = file

      if (kind === "video" && shouldCompress) {
        setPhase({ kind: "compressing", percent: 0 })
        const r = await compressVideo(file, {
          onProgress: (frac) =>
            setPhase({ kind: "compressing", percent: Math.round(frac * 100) }),
        })
        toUpload = r.file
        setStats({ before: r.originalBytes, after: r.compressedBytes })
      }

      setPhase({ kind: "uploading" })
      const safeName = toUpload.name.replace(/[^a-zA-Z0-9._-]/g, "-")
      const pathname = `tools/${toolSlug}/${presetSlug}/${Date.now()}-${safeName}`
      const blob = await upload(pathname, toUpload, {
        access: "public",
        handleUploadUrl: "/api/blob/upload-token",
        contentType: toUpload.type || (kind === "video" ? "video/webm" : "image/jpeg"),
      })
      onChange(blob.url)
      setFile(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al subir")
    } finally {
      setPhase({ kind: "idle" })
    }
  }

  const isBusy = phase.kind !== "idle"

  return (
    <div className="space-y-2 rounded-xl border border-white/10 bg-foreground/[0.02] p-4">
      <p className={LABEL}>{label}</p>

      {value && (
        <div className="space-y-1.5">
          {kind === "video" ? (
            <video
              src={value}
              muted
              playsInline
              autoPlay
              loop
              className="aspect-video w-full rounded-lg border border-white/10 object-cover"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={value}
              alt=""
              className="aspect-video w-full rounded-lg border border-white/10 object-cover"
            />
          )}
          <div className="flex items-center justify-between gap-2 text-[10px] text-foreground/50">
            <code className="truncate font-mono">{value.split("/").at(-1)}</code>
            <button
              type="button"
              onClick={() => onChange("")}
              className="shrink-0 rounded-full border border-rose-400/30 bg-rose-400/10 px-2 py-0.5 font-semibold text-rose-300 hover:bg-rose-400/20"
            >
              Quitar
            </button>
          </div>
        </div>
      )}

      <input
        type="file"
        accept={kind === "video" ? "video/*,.mp4,.webm,.mov" : "image/*"}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        disabled={isBusy}
        className="block w-full text-xs text-foreground/70 file:mr-3 file:rounded-lg file:border-0 file:bg-foreground/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground/80 hover:file:bg-foreground/15"
      />

      {file && (
        <div className="space-y-2 rounded-lg border border-white/10 bg-foreground/[0.03] px-2.5 py-2 text-[11px] text-foreground/75">
          <div className="flex items-center justify-between">
            <span className="truncate font-mono">{file.name}</span>
            <span className="shrink-0">{formatBytes(file.size)}</span>
          </div>

          {kind === "video" && (
            <label className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={shouldCompress}
                onChange={(e) => setShouldCompress(e.target.checked)}
                disabled={isBusy}
                className="mt-0.5 size-3.5 accent-sky-400"
              />
              <span className="leading-tight">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Sparkles className="size-3 text-sky-300" />
                  Comprimir antes de subir
                </span>
                <span className="block text-foreground/55">
                  720p · 2 Mbps · sin audio
                </span>
              </span>
            </label>
          )}

          {phase.kind === "compressing" && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span>Comprimiendo…</span>
                <span className="font-mono">{phase.percent}%</span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-foreground/10">
                <div
                  className="h-full bg-sky-400 transition-[width]"
                  style={{ width: `${phase.percent}%` }}
                />
              </div>
            </div>
          )}

          {stats && phase.kind === "idle" && (
            <p className="text-emerald-300/90">
              ✓ {formatBytes(stats.before)} → {formatBytes(stats.after)} (
              {Math.round((1 - stats.after / stats.before) * 100)}% menos)
            </p>
          )}

          <button
            type="button"
            onClick={handleUpload}
            disabled={isBusy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-sky-400/40 bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-400/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {phase.kind === "compressing" ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Comprimiendo {phase.percent}%
              </>
            ) : phase.kind === "uploading" ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Subiendo…
              </>
            ) : (
              <>
                <Upload className="size-3.5" />
                Subir
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-400/30 bg-red-400/[0.08] px-2.5 py-1.5">
          <AlertCircle className="size-3 shrink-0 text-red-400" />
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}
    </div>
  )
}
