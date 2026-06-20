import { type NextRequest, NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { revalidatePath } from "next/cache"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"

const TEAM_SLUGS = ["victor", "jorge", "maria", "alvaro"] as const

function isTeamSlug(v: string): v is (typeof TEAM_SLUGS)[number] {
  return (TEAM_SLUGS as readonly string[]).includes(v)
}

export async function POST(request: NextRequest) {
  try {
    // Verify admin access
    await requireAcademyAdmin()

    const formData = await request.formData()
    const slug = formData.get("slug")
    const file = formData.get("imageFile")

    if (typeof slug !== "string" || !isTeamSlug(slug)) {
      return NextResponse.json({ error: "Slug de miembro no válido" }, { status: 400 })
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Selecciona una imagen antes de subir." }, { status: 400 })
    }

    // Upload to Vercel Blob
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    const blob = await put(`team/${slug}-${Date.now()}-${safeName}`, file, {
      access: "public",
      contentType: file.type,
    })

    // Update Supabase
    const supabase = createAdminClient()
    const { error } = await supabase
      .from("team_member_photos")
      .update({ photo_url: blob.url, updated_at: new Date().toISOString() })
      .eq("slug", slug)

    if (error) {
      return NextResponse.json({ error: `Error guardando foto: ${error.message}` }, { status: 500 })
    }

    revalidatePath("/academia-site/admin")
    revalidatePath("/academia-site")
    revalidatePath("/academia")

    return NextResponse.json({ url: blob.url })
  } catch (e) {
    console.error("[v0] Team photo upload error:", e)
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error inesperado al subir." }, { status: 500 })
  }
}
