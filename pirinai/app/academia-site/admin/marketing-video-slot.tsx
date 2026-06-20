"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, Loader2, MonitorPlay, Sparkles } from "lucide-react"
import { upload } from "@vercel/blob/client"
import { FileInput } from "@/components/academia/file-input"
import { compressVideo, formatBytes } from "@/lib/blob/compress-video"
import { deleteMarketingPageVideo } from "./actions"

const primaryButtonClassName =
  "w-full cursor-pointer rounded-full border border-sky-400/40 bg-sky-400/15 px-4 py-2 text-sm font-semibold text-sky-200 backdrop-blur-sm transition-all hover:bg-sky-400/25 hover:border-sky-400/60 disabled:opacity-50 disabled:cursor-not-allowed"

const COMPRESS_THRESHOLD_BYTES = 5 * 1024 * 1024

interface MarketingVideoSlotProps {
  slug: string
  type: string
  label: string
  currentUrl: string | null
}

type Phase =
  | { kind: "idle" }
  | { kind: "compressing"; percent: number }
  | { kind: "uploading" }

export function MarketingVideoSlot({ slug, type, label, currentUrl }: MarketingVideoSlotProps) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [shouldCompress, setShouldCompress] = useState(false)
  const [phase, setPhase] = useState<Phase>({ kind: "idle" })
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<{ before: number; after: number } | null>(null)

  useEffect(() => {
    setError(null)
    setStats(null)
    if (!file) {
      setShouldCompress(false)
      return
    }
    const isVideo = file.type.startsWith("video/") || /\.(mp4|mov|webm|mkv)$/i.test(file.name)
    setShouldCompress(isVideo && file.size > COMPRESS_THRESHOLD_BYTES)
  }, [file])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!file) {
      setError("Selecciona un archivo de vídeo antes de subir.")
      return
    }

    try {
      let uploadFile: File = file
      const isVideo = file.type.startsWith("video/") || /\.(mp4|mov|webm|mkv)$/i.test(file.name)

      if (shouldCompress && isVideo) {
        setPhase({ kind: "compressing", percent: 0 })
        const result = await compressVideo(file, {
          onProgress: (frac) =>
            setPhase({ kind: "compressing", percent: Math.round(frac * 100) }),
        })
        uploadFile = result.file
        setStats({ before: result.originalBytes, after: result.compressedBytes })
      }

      setPhase({ kind: "uploading" })
      // 1) Upload directo browser → Vercel Blob (sortea body-size limit)
      const safeName = uploadFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")
      const pathname = `marketing/${slug}/${type}-${Date.now()}-${safeName}`
      const blob = await upload(pathname, uploadFile, {
        access: "public",
        handleUploadUrl: "/api/blob/upload-token",
        contentType: uploadFile.type || "video/webm",
      })

      // 2) Persistir URL en DB
      const response = await fetch("/api/admin/upload-marketing-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, videoType: type, videoUrl: blob.url }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(data.error || `Error ${response.status} al guardar el vídeo`)
        setPhase({ kind: "idle" })
        return
      }
      setFile(null)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado")
    } finally {
      setPhase({ kind: "idle" })
    }
  }

  const isBusy = phase.kind !== "idle"
  const isVideo = file ? file.type.startsWith("video/") || /\.(mp4|mov|webm|mkv)$/i.test(file.name) : false

  return (
    <div className="rounded-xl border border-white/10 bg-background/50 p-3 space-y-2">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>

      {currentUrl ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.07] px-2 py-1.5">
          <MonitorPlay className="size-3.5 shrink-0 text-emerald-300" />
          <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-emerald-200">
            {currentUrl.split("/").at(-1)}
          </span>
          <form action={deleteMarketingPageVideo}>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="videoType" value={type} />
            <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-2 py-0.5 text-[10px] font-semibold text-red-300 hover:bg-red-400/20">
              Quitar
            </button>
          </form>
        </div>
      ) : (
        <p className="text-[10px] text-muted-foreground/60 italic">Sin vídeo</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-2">
        <FileInput
          name="videoFile"
          accept="video/*,.mp4,.webm,.mov"
          colorScheme="sky"
          onFileChange={setFile}
        />

        {file && (
          <div className="rounded-lg border border-white/10 bg-foreground/[0.03] px-2.5 py-2 text-[11px] text-muted-foreground">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono">{file.name}</span>
              <span className="shrink-0">{formatBytes(file.size)}</span>
            </div>

            {isVideo && (
              <label className="mt-2 flex cursor-pointer items-start gap-2 text-foreground/85">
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
                    720p · 2 Mbps · sin audio · {formatBytes(file.size)} → ~
                    {formatBytes(Math.round(file.size * 0.18))} estimado
                  </span>
                </span>
              </label>
            )}

            {phase.kind === "compressing" && (
              <div className="mt-2">
                <div className="mb-1 flex items-center justify-between text-foreground/85">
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
              <p className="mt-1.5 text-emerald-300/90">
                ✓ Comprimido: {formatBytes(stats.before)} → {formatBytes(stats.after)} (
                {Math.round((1 - stats.after / stats.before) * 100)}% menos)
              </p>
            )}
          </div>
        )}

        <button disabled={isBusy || !file} className={primaryButtonClassName}>
          {phase.kind === "compressing" ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              Comprimiendo {phase.percent}%
            </span>
          ) : phase.kind === "uploading" ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              Subiendo…
            </span>
          ) : (
            "Subir vídeo"
          )}
        </button>
      </form>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/[0.08] px-3 py-2">
          <AlertCircle className="size-3.5 shrink-0 text-red-400 mt-0.5" />
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}
    </div>
  )
}
