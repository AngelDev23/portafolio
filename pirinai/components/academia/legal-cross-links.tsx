"use client"

import Link from "next/link"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"

export function LegalCrossLinks({
  current,
}: {
  current: "terminos" | "privacidad"
}) {
  const pathname = useAcademiaPathname()

  return (
    <div className="mt-12 flex flex-wrap gap-4 text-sm">
      {current !== "terminos" && (
        <Link
          href={resolveAcademiaBrowseHref(pathname, "/terminos")}
          className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Términos del servicio
        </Link>
      )}
      {current !== "privacidad" && (
        <Link
          href={resolveAcademiaBrowseHref(pathname, "/privacidad")}
          className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Política de privacidad
        </Link>
      )}
    </div>
  )
}
