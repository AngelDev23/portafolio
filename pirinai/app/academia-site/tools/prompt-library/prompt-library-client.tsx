"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, BookOpen, Check, ChevronDown, Copy, Search, Tag } from "lucide-react"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"
import { NeuralBackground } from "@/components/academia/neural-background"

interface Prompt {
  id: string
  title: string
  description: string | null
  content: string
  category: string
  model_tag: string | null
  sort_order: number
  created_at: string
}

const MODEL_COLORS: Record<string, string> = {
  ChatGPT: "bg-emerald-400/15 text-emerald-200 border-emerald-400/20",
  Claude: "bg-amber-400/15 text-amber-200 border-amber-400/20",
  Cursor: "bg-sky-400/15 text-sky-200 border-sky-400/20",
  Make: "bg-violet-400/15 text-violet-200 border-violet-400/20",
  Gemini: "bg-blue-400/15 text-blue-200 border-blue-400/20",
}

function modelBadgeClass(tag: string | null) {
  if (!tag) return "bg-white/10 text-muted-foreground border-white/10"
  return MODEL_COLORS[tag] ?? "bg-primary/15 text-primary border-primary/20"
}

function PromptCard({ prompt }: { prompt: Prompt }) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-white/20">
      <div
        className="flex cursor-pointer items-start gap-4 p-5"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15">
          <BookOpen className="size-4 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="font-semibold text-foreground">{prompt.title}</h3>
            {prompt.model_tag && (
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${modelBadgeClass(prompt.model_tag)}`}>
                <Tag className="size-3" />
                {prompt.model_tag}
              </span>
            )}
          </div>
          {prompt.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{prompt.description}</p>
          )}
        </div>
        <ChevronDown
          className={`size-4 shrink-0 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </div>

      {expanded && (
        <div className="border-t border-white/10 px-5 pb-5 pt-4 space-y-3">
          <div className="relative rounded-xl border border-white/10 bg-background/60">
            <pre className="overflow-x-auto whitespace-pre-wrap break-words p-4 text-sm leading-relaxed text-foreground/90 font-mono">
              {prompt.content}
            </pre>
          </div>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold transition hover:border-primary/40 hover:bg-primary/[0.08] hover:text-primary"
          >
            {copied ? (
              <>
                <Check className="size-4 text-emerald-400" />
                <span className="text-emerald-300">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="size-4" />
                Copiar prompt
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}

interface PromptLibraryClientProps {
  prompts: Prompt[]
}

export function PromptLibraryClient({ prompts }: PromptLibraryClientProps) {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<string>("todos")

  const categories = ["todos", ...Array.from(new Set(prompts.map((p) => p.category)))]

  const filtered = prompts.filter((p) => {
    const matchesCategory = activeCategory === "todos" || p.category === activeCategory
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <NeuralBackground />

      <div className="relative z-10">
        <Header />

        <main className="pt-28 pb-20 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-10">
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground mb-6"
              >
                <ArrowLeft className="size-4" /> Volver a herramientas
              </Link>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary mb-4">
                Exclusivo para alumnos
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 tracking-tight">
                Librería de <span className="gradient-text">Prompts</span>
              </h1>
              <p className="text-muted-foreground max-w-xl leading-relaxed">
                Prompts curados por el equipo de Pirinai Academy. Copia, adapta y úsalos directamente en tus proyectos.
              </p>
            </div>

            {/* Search + filters */}
            <div className="mb-8 space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar prompts..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] pl-11 pr-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/40 focus:bg-white/[0.06]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                      activeCategory === cat
                        ? "border-primary/50 bg-primary/15 text-primary"
                        : "border-white/10 bg-white/[0.03] text-muted-foreground hover:border-white/20 hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompts list */}
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center">
                <BookOpen className="mx-auto mb-4 size-10 text-muted-foreground" />
                <h2 className="text-xl font-semibold">
                  {prompts.length === 0 ? "Aún no hay prompts publicados" : "Sin resultados"}
                </h2>
                <p className="mt-2 text-muted-foreground">
                  {prompts.length === 0
                    ? "El equipo estará publicando prompts muy pronto."
                    : "Prueba con otro término o categoría."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  )
}
