"use client"

import { useRef, useState } from "react"
import { Paperclip, X } from "lucide-react"

interface FileInputProps {
  name: string
  accept?: string
  className?: string
  colorScheme?: "sky" | "amber"
  /** Notifica al parent cuando cambia el archivo (para previews, compresión, etc.) */
  onFileChange?: (file: File | null) => void
}

export function FileInput({ name, accept, className = "", colorScheme = "sky", onFileChange }: FileInputProps) {
  const [fileName, setFileName] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const colors =
    colorScheme === "amber"
      ? "border-amber-400/40 bg-transparent text-amber-300/70 hover:bg-amber-400/10 hover:text-amber-200 hover:border-amber-400/60"
      : "border-white/20 bg-transparent text-muted-foreground hover:bg-white/[0.06] hover:text-white hover:border-white/30"

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setFileName(file ? file.name : null)
    onFileChange?.(file)
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation()
    setFileName(null)
    if (inputRef.current) inputRef.current.value = ""
    onFileChange?.(null)
  }

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        onChange={handleChange}
        className="sr-only"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium backdrop-blur-sm transition-all ${colors}`}
      >
        <Paperclip className="size-3.5" />
        {fileName ? "Cambiar archivo" : "Seleccionar archivo"}
      </button>

      {fileName ? (
        <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
          <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{fileName}</span>
          <button
            type="button"
            onClick={handleClear}
            className="shrink-0 cursor-pointer text-muted-foreground/60 transition hover:text-red-300"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : (
        <span className="text-xs text-muted-foreground/60">Ningún archivo seleccionado</span>
      )}
    </div>
  )
}
