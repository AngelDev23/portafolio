import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const runtime = "nodejs"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: chat } = await supabase
    .from("prompt_chats")
    .select("id, title, created_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!chat) {
    return NextResponse.json({ error: "Chat no encontrado." }, { status: 404 })
  }

  const { data: messages } = await supabase
    .from("prompt_messages")
    .select("id, role, content, category_label, model, created_at")
    .eq("chat_id", chat.id)
    .order("created_at", { ascending: true })

  return NextResponse.json({ chat, messages: messages ?? [] })
}
