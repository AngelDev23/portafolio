import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  const supabase = createAdminClient()
  // Solo cursos publicados Y con cover image. Si no llegan al menos 2,
  // el componente LatestCourses se oculta solo (< 2 → return null).
  // Evita renderizar cards con placeholder gradient cuando no hay foto real.
  const { data, error } = await supabase
    .from("academy_courses")
    .select("id, slug, name, description, cover_image_url, price_cents, created_at")
    .eq("is_published", true)
    .not("cover_image_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(2)

  if (error || !data) {
    return NextResponse.json([], { status: 200 })
  }

  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  })
}
