"use server"

import { getPresetsForToolPage, TOOLS_PAGE_SIZE } from "@/lib/tools/queries"
import type { ToolPreset } from "@/lib/tools/types"

/**
 * Carga la siguiente tanda de presets de una tool para el autoload con
 * scroll. `limit` lo decide el cliente = columnas × 2 (2 filas reales
 * según el viewport). Devuelve la tanda + si quedan más después de esta.
 */
export async function loadMorePresets(
  toolSlug: string,
  offset: number,
  limit: number = TOOLS_PAGE_SIZE,
): Promise<{ presets: ToolPreset[]; hasMore: boolean }> {
  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 60)
  const { presets, total } = await getPresetsForToolPage(
    toolSlug,
    offset,
    safeLimit,
  )
  return {
    presets,
    hasMore: offset + presets.length < total,
  }
}
