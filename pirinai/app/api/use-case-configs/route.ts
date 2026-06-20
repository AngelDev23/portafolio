import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("use_case_configs")
    .select("id, title, video_url, sort_order")
    .order("sort_order")

  if (error) {
    console.error("[use-case-configs] query error:", error.message)
    return NextResponse.json({ error: "Error loading config" }, { status: 500 })
  }

  const items = (data ?? []).map((row) => ({
    id: row.id,
    title: row.title ?? null,
    video_url: row.video_url ?? null,
  }))

  return NextResponse.json(items, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  })
}
