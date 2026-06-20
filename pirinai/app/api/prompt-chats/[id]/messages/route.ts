import { NextResponse } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { enhancePrompt } from "@/lib/enhance-prompt"

export const runtime = "nodejs"

const schema = z.object({
  lazyPrompt: z.string().trim().min(10).max(6000),
  category: z
    .enum([
      "auto",
      "automation",
      "ai-agent",
      "app-builder",
      "video-content",
      "ads-marketing",
      "data-reporting",
      "educational-content",
      "image-design",
    ])
    .default("auto"),
  context: z.string().trim().max(2500).optional().default(""),
})

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json(
      { error: "Necesitas iniciar sesión para usar esta herramienta." },
      { status: 401 },
    )
  }

  const { data: chat } = await supabase
    .from("prompt_chats")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!chat) {
    return NextResponse.json({ error: "Chat no encontrado." }, { status: 404 })
  }

  let payload: z.infer<typeof schema>
  try {
    payload = schema.parse(await request.json())
  } catch {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 })
  }

  try {
    const result = await enhancePrompt(payload.lazyPrompt, payload.context, payload.category)

    await supabase.from("prompt_messages").insert([
      {
        chat_id: chat.id,
        role: "user",
        content: payload.lazyPrompt,
        category: payload.category,
      },
      {
        chat_id: chat.id,
        role: "assistant",
        content: result.enhancedPrompt,
        category: result.category,
        category_label: result.categoryLabel,
        model: result.model,
      },
    ])

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error interno."
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
