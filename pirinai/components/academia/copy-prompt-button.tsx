"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

export function CopyPromptButton({
  text,
  className,
  label = "Copiar prompt",
}: {
  text: string
  className?: string
  label?: string
}) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard rejected — usuario verá que no se copió */
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary/25"
      }
    >
      {copied ? (
        <>
          <Check className="size-4" />
          Copiado
        </>
      ) : (
        <>
          <Copy className="size-4" />
          {label}
        </>
      )}
    </button>
  )
}
