import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * Persiste la URL de un vídeo de marketing ya subido a Vercel Blob por
 * el cliente vía @vercel/blob/client + /api/blob/upload-token.
 *
 * Body: { slug: string, videoType: string, videoUrl: string }
 */

type MarketingVideoType =
  | "short_1"
  | "short_2"
  | "short_3"
  | "intro"
  | "spec_realestate"
  | "spec_ecommerce"
  | "spec_avatars"

const MARKETING_SLUGS = ["ads", "apps", "automatizaciones"] as const

function isMarketingVideoType(v: string): v is MarketingVideoType {
  return [
    "short_1",
    "short_2",
    "short_3",
    "intro",
    "spec_realestate",
    "spec_ecommerce",
    "spec_avatars",
  ].includes(v)
}

function isMarketingSlug(v: string): v is (typeof MARKETING_SLUGS)[number] {
  return (MARKETING_SLUGS as readonly string[]).includes(v)
}

export async function POST(request: NextRequest) {
  try {
    await requireAcademyAdmin()

    const body = (await request.json()) as {
      slug?: unknown
      videoType?: unknown
      videoUrl?: unknown
    }
    const { slug, videoType, videoUrl } = body

    if (typeof slug !== "string" || !isMarketingSlug(slug)) {
      return NextResponse.json({ error: "Slug de página no válido" }, { status: 400 })
    }
    if (typeof videoType !== "string" || !isMarketingVideoType(videoType)) {
      return NextResponse.json({ error: "Tipo de vídeo no válido" }, { status: 400 })
    }
    if (typeof videoUrl !== "string" || !videoUrl.startsWith("https://")) {
      return NextResponse.json({ error: "URL del vídeo no válida" }, { status: 400 })
    }

    const supabase = createAdminClient()

    if (videoType.startsWith("spec_")) {
      const specKey = videoType.replace("spec_", "")
      const { data: current } = await supabase
        .from("marketing_page_configs")
        .select("spec_videos")
        .eq("slug", slug)
        .maybeSingle()

      const merged = {
        ...((current?.spec_videos ?? {}) as Record<string, string>),
        [specKey]: videoUrl,
      }
      const { error } = await supabase
        .from("marketing_page_configs")
        .update({ spec_videos: merged })
        .eq("slug", slug)

      if (error) {
        return NextResponse.json({ error: `Error guardando vídeo: ${error.message}` }, { status: 500 })
      }
    } else {
      const col =
        videoType === "short_1"
          ? "preview_short_1_url"
          : videoType === "short_2"
            ? "preview_short_2_url"
            : videoType === "short_3"
              ? "preview_short_3_url"
              : "intro_video_url"

      const { error } = await supabase
        .from("marketing_page_configs")
        .update({ [col]: videoUrl })
        .eq("slug", slug)

      if (error) {
        return NextResponse.json({ error: `Error guardando vídeo: ${error.message}` }, { status: 500 })
      }
    }

    revalidatePath(`/academia-site/cursos/${slug}`)
    revalidatePath(`/cursos/${slug}`)
    revalidatePath("/academia-site/admin")

    return NextResponse.json({ url: videoUrl })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error inesperado al guardar el vídeo." },
      { status: 500 }
    )
  }
}
