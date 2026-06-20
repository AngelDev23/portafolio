import { NextResponse } from "next/server"
import { z } from "zod"
import {
  loadPromptKnowledge,
  resolvePromptCategory,
  type PromptCategory,
} from "@/lib/prompt-knowledge"
import { createClient } from "@/lib/supabase/server"

export const runtime = "nodejs"

const requestSchema = z.object({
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

async function ensureStudentSession() {
  const hasSupabaseEnv =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

  if (!hasSupabaseEnv) {
    return { ok: true as const }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    return { ok: false as const }
  }

  return { ok: true as const, userId: data.user.id }
}

export async function POST(request: Request) {
  const session = await ensureStudentSession()
  if (!session.ok) {
    return NextResponse.json(
      { error: "Necesitas iniciar sesión para usar esta herramienta." },
      { status: 401 },
    )
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "Falta configurar OPENAI_API_KEY en el backend." },
      { status: 500 },
    )
  }

  let payload: z.infer<typeof requestSchema>
  try {
    const body = await request.json()
    payload = requestSchema.parse(body)
  } catch {
    return NextResponse.json(
      {
        error:
          "Revisa el lazy prompt. Debe tener al menos 10 caracteres y no superar 6000.",
      },
      { status: 400 },
    )
  }

  const selectedCategory = resolvePromptCategory(
    payload.category as PromptCategory,
    payload.lazyPrompt,
  )
  const knowledge = await loadPromptKnowledge(selectedCategory)

  const systemPrompt = `Eres Prompt Architect de Pirinai Academy. Tu trabajo es convertir lazy prompts de alumnos en prompts maestros excelentes, accionables y listos para copiar.

Usa SIEMPRE estas normas globales:
${knowledge.globalRules}

Usa TAMBIÉN estas normas específicas para la categoría "${knowledge.label}":
${knowledge.specificRules}

Devuelve solo el resultado final en Markdown, sin mencionar que has leído archivos internos. No ejecutes la tarea del alumno: crea el prompt que el alumno debe copiar en otra IA.`

  const userPrompt = `Categoría seleccionada: ${knowledge.label}

Contexto adicional del alumno:
${payload.context || "No indicado"}

Lazy prompt original:
${payload.lazyPrompt}

Genera un prompt mejorado en español con esta estructura:
1. Título corto del prompt.
2. Prompt maestro listo para copiar, dentro de un bloque Markdown claramente delimitado.
3. Variables que el alumno debería completar, si aplica.
4. Preguntas mínimas antes de ejecutar, solo si falta información esencial.
5. Por qué este prompt funciona, en 3-5 bullets.`

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_PROMPT_MODEL || "gpt-4o-mini",
        temperature: 0.35,
        max_tokens: 2200,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    })

    if (!response.ok) {
      const details = await response.text()
      console.error("OpenAI prompt enhancer error", details)
      return NextResponse.json(
        { error: "OpenAI no ha podido generar el prompt. Inténtalo de nuevo." },
        { status: 502 },
      )
    }

    const data = await response.json()
    const enhancedPrompt = data?.choices?.[0]?.message?.content?.trim()

    if (!enhancedPrompt) {
      return NextResponse.json(
        { error: "La IA no devolvió contenido. Prueba con más contexto." },
        { status: 502 },
      )
    }

    return NextResponse.json({
      enhancedPrompt,
      category: selectedCategory,
      categoryLabel: knowledge.label,
      model: process.env.OPENAI_PROMPT_MODEL || "gpt-4o-mini",
    })
  } catch (error) {
    console.error("Prompt enhancer fatal error", error)
    return NextResponse.json(
      { error: "Error interno generando el prompt." },
      { status: 500 },
    )
  }
}