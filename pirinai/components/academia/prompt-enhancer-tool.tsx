"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  Lock,
  Sparkles,
  Wand2,
  ChevronsUpDown,
} from "lucide-react"
import Link from "next/link"
import { usePromptRefiner } from "@/components/academia/prompt-refiner-shell"

// ─── Types ───────────────────────────────────────────────────────────────────

type Category =
  | "auto"
  | "automation"
  | "ai-agent"
  | "app-builder"
  | "video-content"
  | "ads-marketing"
  | "data-reporting"
  | "educational-content"
  | "image-design"

export type DbMessage = {
  id: string
  role: "user" | "assistant" | "error"
  content: string
  category_label?: string
  model?: string
  created_at?: string
}

type LocalMessage = {
  id: string
  role: "user" | "assistant" | "error"
  content: string
  categoryLabel?: string
  model?: string
}

// ─── Constants ───────────────────────────────────────────────────────────────

const categories: { value: Category; label: string; description: string }[] = [
  { value: "auto",               label: "Auto-detectar",      description: "La IA elige las normas según tu lazy prompt." },
  { value: "automation",         label: "Automatización",     description: "Make, n8n, Zapier, CRM, backoffice, soporte." },
  { value: "ai-agent",           label: "Agente IA",          description: "Chatbots, empleados digitales, SDRs, copilotos." },
  { value: "app-builder",        label: "App / web / tool",   description: "MVPs, SaaS, dashboards, herramientas internas." },
  { value: "video-content",      label: "Vídeo / contenido",  description: "UGC, Reels, Shorts, guiones, avatares y anuncios." },
  { value: "ads-marketing",      label: "Ads / marketing",    description: "Copies, funnels, landings, emails y campañas." },
  { value: "data-reporting",     label: "Datos / reporting",  description: "SQL, dashboards, métricas, análisis y decisiones." },
  { value: "educational-content",label: "Contenido educativo",description: "Clases, posts, newsletters, SOPs y documentación." },
  { value: "image-design",       label: "Imagen / diseño",    description: "Prompts visuales para Midjourney, DALL·E, Flux." },
]

const examples = [
  "Agente de WhatsApp para atender leads de una inmobiliaria",
  "Automatizar emails de soporte con IA y guardar en Airtable",
  "Dashboard para controlar gastos de un negocio",
  "Guion para reel vendiendo asesoría de ecommerce",
  "Analizar CSV de ventas y sacar decisiones accionables",
  "Imagen hero premium para academia de IA",
]

function dbToLocal(msg: DbMessage): LocalMessage {
  return {
    id: msg.id,
    role: msg.role,
    content: msg.content,
    categoryLabel: msg.category_label,
    model: msg.model,
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

type Props = {
  chatId?: string
  initialMessages?: DbMessage[]
}

export function PromptEnhancerTool({ chatId: initialChatId, initialMessages }: Props) {
  const { refreshChats } = usePromptRefiner()

  const [messages, setMessages] = useState<LocalMessage[]>(
    initialMessages ? initialMessages.map(dbToLocal) : [],
  )
  const [category, setCategory] = useState<Category>("auto")
  const [lazyPrompt, setLazyPrompt] = useState("")
  const [context, setContext] = useState("")
  const [showContext, setShowContext] = useState(false)
  const [showCategoryMenu, setShowCategoryMenu] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const chatIdRef = useRef<string | null>(initialChatId ?? null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const categoryMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(e.target as Node)) {
        setShowCategoryMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  const canSubmit = lazyPrompt.trim().length >= 10 && !isLoading

  const handleSubmit = async () => {
    if (!canSubmit) return

    const currentLazy = lazyPrompt
    const currentContext = context
    const currentCategory = category

    // Optimistic: add user message immediately
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content: currentLazy },
    ])
    setLazyPrompt("")
    setIsLoading(true)

    try {
      let data: {
        chatId?: string
        enhancedPrompt?: string
        categoryLabel?: string
        model?: string
        error?: string
      }
      let ok: boolean

      if (!chatIdRef.current) {
        // First message — create new chat
        const res = await fetch("/api/prompt-chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lazyPrompt: currentLazy,
            context: currentContext,
            category: currentCategory,
          }),
        })
        ok = res.ok
        data = await res.json()

        if (ok && data.chatId) {
          chatIdRef.current = data.chatId
          // Update URL without re-rendering the page
          window.history.replaceState(null, "", `/tools/prompt-refiner/${data.chatId}`)
          // Refresh sidebar chat list
          refreshChats()
        }
      } else {
        // Subsequent messages — append to existing chat
        const res = await fetch(`/api/prompt-chats/${chatIdRef.current}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lazyPrompt: currentLazy,
            context: currentContext,
            category: currentCategory,
          }),
        })
        ok = res.ok
        data = await res.json()
        if (ok) refreshChats() // update updated_at ordering in sidebar
      }

      if (!ok) {
        const status = !chatIdRef.current ? 401 : 0
        if (status === 401 || data.error?.includes("sesión")) {
          throw new Error("Necesitas iniciar sesión como alumno.")
        }
        throw new Error(data.error || "No se ha podido generar el prompt.")
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.enhancedPrompt ?? "",
          categoryLabel: data.categoryLabel,
          model: data.model,
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "error",
          content: err instanceof Error ? err.message : "Ha ocurrido un error",
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const copyMessage = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content)
    setCopied(id)
    setTimeout(() => setCopied(null), 1800)
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto min-h-0 px-4 py-6">
        {messages.length === 0 ? (
          /* Empty state — mirrors promptcowboy: centered title + input examples */
          <div className="flex flex-col items-center justify-center h-full text-center px-4 min-h-[300px]">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center glow-cyan mb-5">
              <Wand2 className="w-6 h-6" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-2 tracking-tight">
              Turn lazy prompts into
            </h2>
            <h2 className="text-3xl sm:text-4xl font-bold mb-6 tracking-tight">
              <span className="gradient-text">great ones.</span>
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mb-8 leading-relaxed">
              Escribe cualquier idea y el sistema aplica las normas de Pirinai
              para devolverte un prompt maestro listo para usar.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl w-full">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setLazyPrompt(example)}
                  className="text-left rounded-xl border border-foreground/10 bg-foreground/[0.03] px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation */
          <div className="max-w-3xl mx-auto space-y-6 pb-2">
            {messages.map((msg) => {
              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary/20 border border-primary/25 px-5 py-3.5 text-sm text-foreground leading-relaxed">
                      {msg.content}
                    </div>
                  </div>
                )
              }

              if (msg.role === "error") {
                return (
                  <div key={msg.id} className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-red-500/25 bg-red-500/10 px-5 py-3.5 text-sm text-red-300 leading-relaxed">
                      <p>{msg.content}</p>
                      {msg.content.includes("iniciar sesión") && (
                        <Link
                          href="/auth/login?next=/tools/prompt-refiner"
                          className="mt-3 inline-flex items-center gap-1.5 text-foreground underline underline-offset-4 text-xs"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          Iniciar sesión
                        </Link>
                      )}
                    </div>
                  </div>
                )
              }

              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[90%] w-full">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <div className="w-6 h-6 rounded-lg bg-primary/15 text-primary flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      {msg.categoryLabel && (
                        <span className="rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 text-xs">
                          {msg.categoryLabel}
                        </span>
                      )}
                      {msg.model && (
                        <span className="text-xs text-muted-foreground">
                          {msg.model}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => copyMessage(msg.id, msg.content)}
                        className="ml-auto rounded-lg border border-foreground/10 bg-foreground/5 px-2.5 py-1 text-xs font-medium text-muted-foreground flex items-center gap-1.5 hover:border-primary/30 hover:text-foreground transition-colors"
                      >
                        {copied === msg.id ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copied === msg.id ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap rounded-2xl rounded-tl-sm glass border border-foreground/10 p-5 text-sm leading-7 text-foreground/90 font-mono overflow-x-auto">
                      {msg.content}
                    </pre>
                  </div>
                </div>
              )
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2.5 px-5 py-3.5 rounded-2xl rounded-bl-sm glass border border-foreground/10">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">
                    Refinando prompt...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area — fixed bottom, mirrors promptcowboy layout */}
      <div className="flex-shrink-0 border-t border-foreground/10 bg-background/80 backdrop-blur-sm px-4 py-4">
        <div className="max-w-3xl mx-auto">
          {/* Context (collapsible) */}
          {showContext && (
            <div className="mb-3">
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Contexto: nicho, herramientas, objetivo, audiencia, tono, restricciones..."
                rows={2}
                className="w-full resize-none rounded-xl bg-foreground/5 border border-foreground/10 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/55 outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          )}

          {/* Main input card — matches promptcowboy's rounded card */}
          <div className="rounded-2xl bg-foreground/5 border border-foreground/10 focus-within:border-primary/40 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
            <textarea
              value={lazyPrompt}
              onChange={(e) => setLazyPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Crea un..."
              rows={3}
              className="w-full resize-none bg-transparent px-5 pt-4 pb-2 text-sm text-foreground placeholder:text-muted-foreground/55 outline-none"
            />

            {/* Bottom bar inside card: type selector left, controls right */}
            <div className="flex items-center justify-between px-4 pb-3 pt-1">
              {/* Left: Prompt type dropdown */}
              <div className="relative" ref={categoryMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowCategoryMenu((v) => !v)}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                    showCategoryMenu
                      ? "bg-primary/15 text-primary border border-primary/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/5 border border-transparent"
                  }`}
                >
                  <span className="text-muted-foreground/60 font-normal">Tipo de prompt:</span>
                  <span className={category !== "auto" ? "text-primary" : ""}>
                    {categories.find((c) => c.value === category)?.label ?? "Auto-detectar"}
                  </span>
                  <ChevronsUpDown className="w-3 h-3 opacity-50" />
                </button>

                {/* Dropdown — opens upward */}
                {showCategoryMenu && (
                  <div className="absolute bottom-full left-0 mb-2 w-72 glass-strong border border-foreground/15 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden z-50">
                    <div className="p-1.5">
                      {categories.map((cat) => {
                        const isSelected = category === cat.value
                        return (
                          <button
                            key={cat.value}
                            type="button"
                            onClick={() => {
                              setCategory(cat.value)
                              setShowCategoryMenu(false)
                            }}
                            className={`w-full text-left rounded-xl px-3 py-2.5 transition-all flex items-start gap-3 ${
                              isSelected
                                ? "bg-primary/15 text-primary"
                                : "text-foreground/80 hover:bg-foreground/5 hover:text-foreground"
                            }`}
                          >
                            <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${isSelected ? "bg-primary" : "bg-foreground/20"}`} />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold leading-tight">{cat.label}</p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{cat.description}</p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: context toggle + send */}
              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                <button
                  type="button"
                  onClick={() => setShowContext(!showContext)}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors"
                >
                  {showContext ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  {showContext ? "Ocultar contexto" : "Añadir contexto"}
                </button>

                {lazyPrompt.length > 0 && lazyPrompt.length < 10 && (
                  <span className="text-xs text-muted-foreground/50">
                    {10 - lazyPrompt.length}
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-transform"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ArrowUp className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground/40 text-center mt-2">
            Enter para enviar · Shift+Enter nueva línea
          </p>
        </div>
      </div>
    </div>
  )
}
