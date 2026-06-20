"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, ImageIcon, Trash2, Loader2 } from "lucide-react"
import { FileInput } from "@/components/academia/file-input"
import { deleteTeamPhoto } from "./actions"

interface TeamPhotoSlotProps {
  slug: string
  displayName: string
  role: string
  currentUrl: string | null
}

const primaryButtonClassName =
  "w-full cursor-pointer rounded-full border border-sky-400/40 bg-sky-400/15 px-4 py-2 text-sm font-semibold text-sky-200 backdrop-blur-sm transition-all hover:bg-sky-400/25 hover:border-sky-400/60 disabled:cursor-not-allowed disabled:opacity-60"

export function TeamPhotoSlot({ slug, displayName, role, currentUrl }: TeamPhotoSlotProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setIsPending(true)

    try {
      const formData = new FormData(e.currentTarget)

      const response = await fetch("/api/admin/upload-team-photo", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Error al subir la foto")
        return
      }

      // Refresh the page to show the new photo
      router.refresh()
    } catch (err) {
      console.error("[v0] Upload error:", err)
      setError(err instanceof Error ? err.message : "Error inesperado al subir.")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-background/50 p-3 space-y-2">
      <div>
        <p className="text-sm font-bold text-foreground">{displayName}</p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/85">{role}</p>
      </div>

      {currentUrl ? (
        <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-emerald-400/20 bg-emerald-400/[0.05]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentUrl}
            alt={displayName}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </div>
      ) : (
        <div className="flex aspect-[3/4] items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/[0.02]">
          <ImageIcon className="size-6 text-muted-foreground/40" />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2">
        <input type="hidden" name="slug" value={slug} />
        <FileInput name="imageFile" accept="image/png,image/jpeg,image/webp,image/avif" colorScheme="sky" />
        <button type="submit" disabled={isPending} className={primaryButtonClassName}>
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              Subiendo…
            </span>
          ) : currentUrl ? (
            "Reemplazar"
          ) : (
            "Subir foto"
          )}
        </button>
      </form>

      {currentUrl && (
        <form action={deleteTeamPhoto}>
          <input type="hidden" name="slug" value={slug} />
          <button
            type="submit"
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition-all hover:border-red-400/60 hover:bg-red-400/20"
          >
            <Trash2 className="size-3.5" />
            Quitar
          </button>
        </form>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/[0.08] px-3 py-2">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-red-400" />
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}
    </div>
  )
}
