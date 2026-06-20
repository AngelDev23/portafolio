import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PromptEnhancerTool, type DbMessage } from "@/components/academia/prompt-enhancer-tool"

type Props = {
  params: Promise<{ chatId: string }>
}

export default async function ChatPage({ params }: Props) {
  const { chatId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Auth is handled by layout, but double-check ownership here
  if (!user) notFound()

  const { data: chat } = await supabase
    .from("prompt_chats")
    .select("id, title, user_id")
    .eq("id", chatId)
    .eq("user_id", user.id)
    .single()

  if (!chat) notFound()

  const { data: messages } = await supabase
    .from("prompt_messages")
    .select("id, role, content, category_label, model, created_at")
    .eq("chat_id", chat.id)
    .order("created_at", { ascending: true })

  return (
    <PromptEnhancerTool
      chatId={chat.id}
      initialMessages={(messages ?? []) as DbMessage[]}
    />
  )
}
