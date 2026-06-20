import "server-only"

import { cache } from "react"

/**
 * Resuelve si una URL de media es vídeo o imagen.
 *
 * PROBLEMA QUE RESUELVE: los assets de tool_presets se suben a Vercel Blob
 * con pathname `tools/placeholders/<uuid>-<slug>` — SIN extensión. Decidir
 * `<video>` vs `<img>` por la extensión del fichero (lo que hacía
 * `isVideoUrl`) falla: un mp4 sin `.mp4` se renderiza como `<img src=mp4>`,
 * que es una imagen rota en Chrome/Firefox/Opera (Safari es laxo y pinta el
 * primer frame, por eso "se veía" solo ahí).
 *
 * Estrategia:
 *  1. Fast-path por extensión (gratis, sin red) — cubre assets nuevos que ya
 *     suben con extensión y URLs externas.
 *  2. Si no hay extensión reconocible (blob opaco), un HEAD al recurso lee su
 *     Content-Type real. El veredicto se memoiza en proceso: los blobs son
 *     inmutables, así que el content-type de una URL nunca cambia.
 */

export type MediaKind = "video" | "image"

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i
const IMAGE_EXT = /\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i

// Cache en proceso (sobrevive entre requests en instancias calientes). Clave =
// URL, valor = veredicto. Los blobs son inmutables → cachear "para siempre" es
// correcto y evita repetir el HEAD.
const memo = new Map<string, MediaKind>()

async function probeKind(url: string): Promise<MediaKind> {
  if (VIDEO_EXT.test(url)) return "video"
  if (IMAGE_EXT.test(url)) return "image"

  const cached = memo.get(url)
  if (cached) return cached

  // Sin extensión reconocible → mirar el Content-Type real.
  let kind: MediaKind = "image" // fallback seguro (lo previo asumía imagen).
  try {
    const res = await fetch(url, { method: "HEAD" })
    const ct = res.headers.get("content-type")?.toLowerCase() ?? ""
    if (ct.startsWith("video/")) kind = "video"
    else if (ct.startsWith("image/")) kind = "image"
  } catch {
    /* red caída → fallback imagen */
  }
  memo.set(url, kind)
  return kind
}

/** Memoizado por request (React cache) sobre el memo de proceso. */
export const resolveMediaKind = cache(probeKind)

/**
 * Resuelve un lote de URLs a un Map<url, kind> en paralelo. URLs nulas se
 * ignoran. Útil para que un Server Component resuelva de golpe todos los media
 * de la página antes de renderizar.
 */
export async function resolveMediaKinds(
  urls: ReadonlyArray<string | null | undefined>,
): Promise<Map<string, MediaKind>> {
  const uniq = [...new Set(urls.filter((u): u is string => typeof u === "string" && u.length > 0))]
  const entries = await Promise.all(
    uniq.map(async (u) => [u, await resolveMediaKind(u)] as const),
  )
  return new Map(entries)
}
