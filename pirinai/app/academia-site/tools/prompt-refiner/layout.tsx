import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/academia/header"
import { NeuralBackground } from "@/components/academia/neural-background"
import { PromptRefinerShell } from "@/components/academia/prompt-refiner-shell"

export default async function PromptRefinerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/tools/prompt-refiner")
  }

  return (
    <div className="h-screen bg-background overflow-hidden flex flex-col">
      <NeuralBackground />

      <div className="relative z-10 flex flex-col h-full">
        <Header />

        {/* Spacer for fixed header */}
        <div className="h-[72px] flex-shrink-0" />

        {/* Sidebar + content */}
        <div className="flex-1 min-h-0">
          <PromptRefinerShell>{children}</PromptRefinerShell>
        </div>
      </div>
    </div>
  )
}
