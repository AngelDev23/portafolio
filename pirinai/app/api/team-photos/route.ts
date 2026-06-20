import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("team_member_photos")
    .select("slug, photo_url")

  const bySlug: Record<string, string | null> = {}
  for (const row of data ?? []) {
    bySlug[row.slug as string] = (row.photo_url as string | null) ?? null
  }

  return NextResponse.json(bySlug, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  })
}
