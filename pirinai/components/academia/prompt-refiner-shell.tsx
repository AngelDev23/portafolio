"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  MessageSquare,
  PanelLeft,
  PanelLeftClose,
  Plus,
  Loader2,
} from "lucide-react"

// ─── Types ───────────────────────────────────────────────────────────────────

export type Chat = {
  id: string
  title: string
  created_at: string
  updated_at: string
}

type ShellCtx = {
  chats: Chat[]
  isLoadingChats: boolean
  refreshChats: () => Promise<void>
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}

// ─── Context ─────────────────────────────────────────────────────────────────

const PromptRefinerContext = createContext<ShellCtx>({
  chats: [],
  isLoadingChats: false,
  refreshChats: async () => {},
  sidebarOpen: true,
  setSidebarOpen: () => {},
})

export function usePromptRefiner() {
  return useContext(PromptRefinerContext)
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────

function Sidebar() {
  const { chats, isLoadingChats, sidebarOpen, setSidebarOpen } = usePromptRefiner()
  const pathname = usePathname()

  if (!sidebarOpen) {
    return (
      <div className="flex-shrink-0 flex flex-col border-r border-foreground/10 bg-background/40 backdrop-blur-sm p-2 items-center gap-3 pt-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
          title="Abrir sidebar"
        >
          <PanelLeft className="w-4 h-4" />
        </button>
        <Link
          href="/tools/prompt-refiner"
          className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
          title="Nuevo prompt"
        >
          <Plus className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  return (
    <aside className="flex-shrink-0 w-56 flex flex-col border-r border-foreground/10 bg-background/40 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-foreground/10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-accent flex-shrink-0" />
          <span className="text-sm font-semibold text-foreground truncate">
            Prompt Refiner
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors flex-shrink-0"
          title="Cerrar sidebar"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* New Prompt */}
      <div className="p-3">
        <Link
          href="/tools/prompt-refiner"
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 border border-foreground/10 bg-foreground/[0.03] hover:bg-primary/10 hover:border-primary/30 hover:text-primary text-sm font-medium text-foreground/80 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nuevo prompt
        </Link>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {isLoadingChats ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        ) : chats.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6 px-2">
            Aún no tienes chats guardados.
          </p>
        ) : (
          chats.map((chat) => {
            const isActive = pathname.includes(chat.id)
            return (
              <Link
                key={chat.id}
                href={`/tools/prompt-refiner/${chat.id}`}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm truncate transition-colors ${
                  isActive
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{chat.title}</span>
              </Link>
            )
          })
        )}
      </div>

      {/* Footer: link back to tools list */}
      <div className="border-t border-foreground/10 p-3">
        <Link
          href="/tools"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Todas las herramientas
        </Link>
      </div>
    </aside>
  )
}

// ─── Shell (provider + layout) ───────────────────────────────────────────────

export function PromptRefinerShell({ children }: { children: React.ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([])
  const [isLoadingChats, setIsLoadingChats] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const refreshChats = useCallback(async () => {
    try {
      const res = await fetch("/api/prompt-chats")
      if (!res.ok) return
      const data = await res.json()
      setChats(data.chats ?? [])
    } catch {
      // silent — sidebar is non-critical
    }
  }, [])

  useEffect(() => {
    setIsLoadingChats(true)
    refreshChats().finally(() => setIsLoadingChats(false))
  }, [refreshChats])

  return (
    <PromptRefinerContext.Provider
      value={{ chats, isLoadingChats, refreshChats, sidebarOpen, setSidebarOpen }}
    >
      <div className="flex h-full">
        <Sidebar />
        <main className="flex-1 min-w-0 flex flex-col">{children}</main>
      </div>
    </PromptRefinerContext.Provider>
  )
}
