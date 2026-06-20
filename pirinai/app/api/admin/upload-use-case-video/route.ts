import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * Persiste la URL de un vídeo ya subido a Vercel Blob por el cliente.
 *
 * El archivo NO pasa por esta función — el cliente sube directo a Blob
 * vía @vercel/blob/client + /api/blob/upload-token. Esto sortea el
 * body-size limit de Vercel Functions (~4.5 MB) que provocaba 413 en
 * vídeos grandes.
 *
 * Body esperado: { useCaseId: string, videoUrl: string }
 *   videoUrl debe ser https:// y apuntar a un blob del proyecto.
 */

const USE_CASE_IDS = [
  "real-estate",
  "architecture",
  "product-model",
  "website",
  "ugc",
  "avatar",
  "influencer",
  "virtual-employee",
  "invoices",
  "dashboard",
  "system",
  "app",
] as const

type UseCaseId = (typeof USE_CASE_IDS)[number]

function isUseCaseId(v: string): v is UseCaseId {
  return (USE_CASE_IDS as readonly string[]).includes(v)
}

export async function POST(request: NextRequest) {
  try {
    await requireAcademyAdmin()

    const body = (await request.json()) as { useCaseId?: unknown; videoUrl?: unknown }
    const { useCaseId, videoUrl } = body

    if (typeof useCaseId !== "string" || !isUseCaseId(useCaseId)) {
      return NextResponse.json({ error: "ID de caso de uso no válido" }, { status: 400 })
    }
    if (typeof videoUrl !== "string" || !videoUrl.startsWith("https://")) {
      return NextResponse.json({ error: "URL del vídeo no válida" }, { status: 400 })
    }

    const supabase = createAdminClient()
    const { error } = await supabase
      .from("use_case_configs")
      .update({ video_url: videoUrl, updated_at: new Date().toISOString() })
      .eq("id", useCaseId)

    if (error) {
      return NextResponse.json({ error: `Error guardando vídeo: ${error.message}` }, { status: 500 })
    }

    revalidatePath("/academia-site/admin")
    revalidatePath("/")

    return NextResponse.json({ url: videoUrl })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error inesperado al guardar el vídeo." },
      { status: 500 }
    )
  }
}
