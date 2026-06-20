import "server-only"

import { cache } from "react"
import { createAdminClient } from "@/lib/supabase/admin"
import type { SeoOverride } from "@/lib/academy-types"

/**
 * Lee el override SEO para un path. Devuelve null si no hay.
 * Pensado para llamarse desde `generateMetadata` y desde los componentes
 * JSON-LD de cada page — el `cache()` de React garantiza una sola query
 * por request aunque varios consumidores lo llamen.
 *
 * Idempotente y resiliente: si la tabla no existe aún (migration no aplicada),
 * devuelve null en lugar de petar.
 */
export const getSeoOverride = cache(
  async (pagePath: string): Promise<SeoOverride | null> => {
    try {
      const supabase = createAdminClient()
      const { data, error } = await supabase
        .from("seo_overrides")
        .select("page_path, title, description, og_image_url, canonical_url, jsonld, updated_at, updated_by")
        .eq("page_path", pagePath)
        .maybeSingle()

      if (error || !data) return null
      return data as SeoOverride
    } catch {
      return null
    }
  },
)
