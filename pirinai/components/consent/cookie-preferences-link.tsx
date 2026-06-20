"use client"

import { useState } from "react"
import { CookiePreferencesDialog } from "./cookie-preferences-dialog"

/**
 * Link inline para reabrir el dialog de preferencias desde donde quieras
 * (footer, página de privacidad, etc.).
 */
export function CookiePreferencesLink({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "text-sm text-foreground/55 transition-colors hover:text-foreground/85"
        }
      >
        Preferencias de cookies
      </button>
      <CookiePreferencesDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}
