import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * Persiste la URL de un media (imagen o vídeo) ya subido a Vercel Blob
 * por el cliente vía @vercel/blob/client + /api/blob/upload-token.
 *
 * Body: { sector: string, slotIndex: 1|2|3, mediaUrl: string }
 */

const SECTOR_SLUGS = ["inmobiliarias", "pymes", "marketing"] as const

function isSectorSlug(v: string): v is (typeof SECTOR_SLUGS)[number] {
  return (SECTOR_SLUGS as readonly string[]).includes(v)
}

export async function POST(request: NextRequest) {
  try {
    await requireAcademyAdmin()

    const body = (await request.json()) as {
      sector?: unknown
      slotIndex?: unknown
      mediaUrl?: unknown
    }
    const { sector, slotIndex, mediaUrl } = body

    if (typeof sector !== "string" || !isSectorSlug(sector)) {
      return NextResponse.json({ error: "Sector no válido" }, { status: 400 })
    }

    const slot =
      typeof slotIndex === "number"
        ? slotIndex
        : typeof slotIndex === "string"
          ? Number.parseInt(slotIndex, 10)
          : NaN
    if (![1, 2, 3].includes(slot)) {
      return NextResponse.json({ error: "Slot no válido" }, { status: 400 })
    }

    if (typeof mediaUrl !== "string" || !mediaUrl.startsWith("https://")) {
      return NextResponse.json({ error: "URL no válida" }, { status: 400 })
    }

    const supabase = createAdminClient()
    const { error } = await supabase
      .from("sector_media_configs")
      .update({ media_url: mediaUrl, updated_at: new Date().toISOString() })
      .eq("sector", sector)
      .eq("slot_index", slot)

    if (error) {
      return NextResponse.json({ error: `Error guardando: ${error.message}` }, { status: 500 })
    }

    revalidatePath("/academia-site/admin")
    revalidatePath("/academia-site")
    revalidatePath("/academia")

    return NextResponse.json({ url: mediaUrl })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error inesperado." },
      { status: 500 }
    )
  }
}
