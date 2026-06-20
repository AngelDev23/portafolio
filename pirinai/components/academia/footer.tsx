"use client"

import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import Link from "next/link"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import { DevLabel } from "@/components/dev-label"
import { CookiePreferencesLink } from "@/components/consent/cookie-preferences-link"

export function Footer() {
  const pathname = useAcademiaPathname()
  return (
    <footer className="relative border-t border-foreground/5 mt-32">
      <DevLabel name="Footer" />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary via-accent to-chart-2 opacity-80" />
            <span className="text-sm text-foreground/60">Pirinai Academy</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-foreground/50">
            <Link
              href={resolveAcademiaBrowseHref(pathname, "/terminos")}
              className="hover:text-foreground/80"
            >
              Términos
            </Link>
            <Link
              href={resolveAcademiaBrowseHref(pathname, "/privacidad")}
              className="hover:text-foreground/80"
            >
              Privacidad
            </Link>
            <CookiePreferencesLink className="text-sm text-foreground/50 hover:text-foreground/80 transition-colors" />
            <span className="text-foreground/40">
              &copy; {new Date().getFullYear()}
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
