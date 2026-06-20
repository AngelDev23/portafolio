"use client"

import { useRef, useState } from "react"
import { ImageIcon, X } from "lucide-react"

interface CoverImageInputProps {
  currentUrl?: string | null
}

export function CoverImageInput({ currentUrl }: CoverImageInputProps) {
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
  }

  function handleClear() {
    setPreview(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="space-y-2">
      {preview ? (
        <div className="group relative overflow-hidden rounded-xl border border-white/10 bg-black/40">
          <img
            src={preview}
            alt="Portada"
            className="aspect-video w-full object-cover"
          />
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2 top-2 cursor-pointer rounded-full border border-white/20 bg-black/60 p-1 text-white/70 opacity-0 backdrop-blur-sm transition-all hover:text-white group-hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] text-muted-foreground transition hover:border-sky-400/40 hover:bg-sky-400/[0.04] hover:text-sky-300"
        >
          <ImageIcon className="size-8" />
          <span className="text-sm">Click para subir portada</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        name="coverImageFile"
        accept="image/*"
        onChange={handleChange}
        className="sr-only"
      />

      {/* Preserve current URL when no new file is selected */}
      <input type="hidden" name="currentCoverImageUrl" value={preview && !preview.startsWith("blob:") ? preview : ""} />
    </div>
  )
}
