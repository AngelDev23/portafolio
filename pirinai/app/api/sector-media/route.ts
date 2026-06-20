import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

const SECTORS = ["inmobiliarias", "pymes", "marketing"] as const

export async function GET() {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("sector_media_configs")
    .select("sector, slot_index, media_url")

  if (error) {
    console.error("[sector-media] query error:", error.message)
    return NextResponse.json({ error: "Error loading media config" }, { status: 500 })
  }

  const bySector: Record<string, (string | null)[]> = {
    inmobiliarias: [null, null, null],
    pymes: [null, null, null],
    marketing: [null, null, null],
  }
  for (const row of data ?? []) {
    const sector = row.sector as string
    const idx = (row.slot_index as number) - 1
    if (SECTORS.includes(sector as (typeof SECTORS)[number]) && idx >= 0 && idx < 3) {
      bySector[sector][idx] = (row.media_url as string | null) ?? null
    }
  }

  return NextResponse.json(bySector, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  })
}
