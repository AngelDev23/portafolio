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

export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: chats, error } = await supabase
    .from("prompt_chats")
    .select("id, title, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(50)

  if (error) {
    return NextResponse.json({ error: "Error al cargar chats." }, { status: 500 })
  }

  return NextResponse.json({ chats: chats ?? [] })
}

export async function POST(request: Request) {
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

  let payload: z.infer<typeof schema>
  try {
    payload = schema.parse(await request.json())
  } catch {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 })
  }

  try {
    const result = await enhancePrompt(payload.lazyPrompt, payload.context, payload.category)

    const title =
      payload.lazyPrompt.slice(0, 55) +
      (payload.lazyPrompt.length > 55 ? "…" : "")

    const { data: chat, error: chatError } = await supabase
      .from("prompt_chats")
      .insert({ user_id: user.id, title })
      .select("id")
      .single()

    if (chatError || !chat) {
      return NextResponse.json({ error: "Error al crear el chat." }, { status: 500 })
    }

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

    return NextResponse.json({ chatId: chat.id, ...result })
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error interno."
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
