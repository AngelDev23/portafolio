"use client"

import { useState } from "react"
import { Cookie } from "lucide-react"
import Link from "next/link"
import { useConsent, writeConsent } from "@/lib/consent"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import { CookiePreferencesDialog } from "./cookie-preferences-dialog"

/**
 * Banner que aparece SOLO si el usuario no ha tomado decisión todavía.
 * Una vez decide (aceptar / rechazar / personalizar), el banner se oculta
 * y se accede a la configuración desde el footer (CookiePreferencesLink).
 */
export function CookieBanner() {
  const { hasDecided } = useConsent()
  const [openDialog, setOpenDialog] = useState(false)
  const pathname = useAcademiaPathname()

  // Mientras no haya hidratado (state inicial) o el usuario ya decidió, ocultar
  if (hasDecided) {
    return <CookiePreferencesDialog open={openDialog} onClose={() => setOpenDialog(false)} />
  }

  const acceptAll = () => writeConsent({ analytics: true, marketing: true })
  const rejectAll = () => writeConsent({ analytics: false, marketing: false })

  return (
    <>
      <div
        role="region"
        aria-label="Aviso de cookies"
        className="fixed inset-x-0 bottom-0 z-[180] border-t border-white/10 bg-background/95 backdrop-blur-md shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.5)]"
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <Cookie className="mt-0.5 size-5 shrink-0 text-primary/85" aria-hidden />
            <p className="text-sm leading-relaxed text-foreground/80">
              Usamos cookies para que la web funcione y, con tu permiso, para medir cómo se usa
              y mejorar la experiencia. Las técnicas son imprescindibles; el resto solo si tú
              quieres. Más info en nuestra{" "}
              <Link
                href={resolveAcademiaBrowseHref(pathname, "/privacidad")}
                className="font-semibold underline underline-offset-2 hover:text-foreground"
              >
                política de privacidad
              </Link>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setOpenDialog(true)}
              className="rounded-full border border-white/15 bg-foreground/[0.04] px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-white/30 hover:bg-foreground/[0.08]"
            >
              Personalizar
            </button>
            <button
              type="button"
              onClick={rejectAll}
              className="rounded-full border border-white/15 bg-foreground/[0.04] px-4 py-2 text-sm font-semibold text-foreground/85 transition-colors hover:border-white/30 hover:bg-foreground/[0.08]"
            >
              Rechazar
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className="rounded-full bg-gradient-to-r from-primary to-accent px-5 py-2 text-sm font-semibold text-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-[1.02]"
            >
              Aceptar todo
            </button>
          </div>
        </div>
      </div>

      <CookiePreferencesDialog open={openDialog} onClose={() => setOpenDialog(false)} />
    </>
  )
}
