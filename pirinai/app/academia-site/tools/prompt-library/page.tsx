import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { PromptLibraryClient } from "./prompt-library-client"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/tools/prompt-library",
    title: "Librería de Prompts | Pirinai Academy",
    description: "Prompts curados por el equipo de Pirinai Academy. Listos para usar.",
    noindex: true,
  })
}

export default async function PromptLibraryPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/tools/prompt-library")
  }

  const admin = createAdminClient()
  const { data: prompts } = await admin
    .from("academy_prompts")
    .select("id, title, description, content, category, model_tag, sort_order, created_at")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })

  return <PromptLibraryClient prompts={prompts ?? []} />
}
