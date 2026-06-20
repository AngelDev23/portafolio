"use client"

import { useEffect, useState } from "react"
import { X, Check } from "lucide-react"
import { CATEGORIES, useConsent, writeConsent } from "@/lib/consent"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import Link from "next/link"

interface Props {
  open: boolean
  onClose: () => void
}

export function CookiePreferencesDialog({ open, onClose }: Props) {
  const { state } = useConsent()
  const pathname = useAcademiaPathname()
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  // Cuando se abre el dialog, hidratar toggles con el estado actual
  useEffect(() => {
    if (!open) return
    setAnalytics(state?.analytics ?? false)
    setMarketing(state?.marketing ?? false)
  }, [open, state])

  // Esc para cerrar
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const save = () => {
    writeConsent({ analytics, marketing })
    onClose()
  }

  const acceptAll = () => {
    writeConsent({ analytics: true, marketing: true })
    onClose()
  }

  const rejectAll = () => {
    writeConsent({ analytics: false, marketing: false })
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-prefs-title"
      className="fixed inset-0 z-[200] flex items-end justify-center p-4 bg-background/80 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-background/95 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex size-8 items-center justify-center rounded-full text-foreground/55 transition-colors hover:bg-foreground/10 hover:text-foreground"
          aria-label="Cerrar"
        >
          <X className="size-4" />
        </button>

        <div className="p-6 sm:p-8">
          <h2 id="cookie-prefs-title" className="text-2xl font-bold tracking-tight text-foreground">
            Preferencias de cookies
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/70">
            Usamos cookies para hacer funcionar la web, medir cómo se usa y mejorar tu experiencia.
            Las técnicas son imprescindibles; el resto solo se activan con tu permiso explícito.
            Puedes cambiar esto cuando quieras desde el footer.
          </p>

          <div className="mt-6 space-y-4">
            {/* Necesarias — siempre on, no editable */}
            <CategoryRow
              label="Necesarias"
              description="Cookies imprescindibles: autenticación, preferencias, protección contra abuso. Sin ellas la web no funciona."
              checked={true}
              disabled
              tag="Siempre activas"
            />

            {CATEGORIES.map((cat) => (
              <CategoryRow
                key={cat.id}
                label={cat.label}
                description={cat.description}
                checked={cat.id === "analytics" ? analytics : marketing}
                onChange={(v) => {
                  if (cat.id === "analytics") setAnalytics(v)
                  else setMarketing(v)
                }}
              />
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={rejectAll}
              className="rounded-full border border-white/15 bg-foreground/[0.04] px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-white/30 hover:bg-foreground/[0.08]"
            >
              Rechazar todo
            </button>
            <button
              type="button"
              onClick={save}
              className="rounded-full border border-white/15 bg-foreground/[0.04] px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-white/30 hover:bg-foreground/[0.08]"
            >
              Guardar selección
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-5 py-2 text-sm font-semibold text-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-[1.02]"
            >
              <Check className="size-4" /> Aceptar todo
            </button>
          </div>

          <p className="mt-5 text-[11px] text-foreground/45">
            Lee nuestra{" "}
            <Link
              href={resolveAcademiaBrowseHref(pathname, "/privacidad")}
              className="underline underline-offset-2 hover:text-foreground/70"
            >
              política de privacidad
            </Link>
            {" "}para más detalles.
          </p>
        </div>
      </div>
    </div>
  )
}

function CategoryRow({
  label,
  description,
  checked,
  disabled,
  onChange,
  tag,
}: {
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange?: (v: boolean) => void
  tag?: string
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-foreground/[0.03] p-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-foreground">{label}</h3>
          {tag && (
            <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              {tag}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-foreground/65">{description}</p>
      </div>
      <Toggle checked={checked} disabled={disabled} onChange={onChange} ariaLabel={label} />
    </div>
  )
}

function Toggle({
  checked,
  onChange,
  disabled,
  ariaLabel,
}: {
  checked: boolean
  onChange?: (v: boolean) => void
  disabled?: boolean
  ariaLabel: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange?.(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
        checked ? "bg-primary" : "bg-white/15"
      } ${disabled ? "cursor-not-allowed opacity-70" : "hover:opacity-90"}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none inline-block size-5 translate-y-0.5 transform rounded-full bg-white shadow-md transition-transform ${
          checked ? "translate-x-[1.375rem]" : "translate-x-0.5"
        }`}
      />
    </button>
  )
}
