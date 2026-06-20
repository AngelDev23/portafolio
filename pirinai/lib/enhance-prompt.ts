import {
  loadPromptKnowledge,
  resolvePromptCategory,
  type PromptCategory,
} from "@/lib/prompt-knowledge"

export type EnhanceResult = {
  enhancedPrompt: string
  category: Exclude<PromptCategory, "auto">
  categoryLabel: string
  model: string
}

export async function enhancePrompt(
  lazyPrompt: string,
  context: string,
  category: string,
): Promise<EnhanceResult> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error("Falta configurar OPENAI_API_KEY en el backend.")

  const selectedCategory = resolvePromptCategory(
    category as PromptCategory,
    lazyPrompt,
  )
  const knowledge = await loadPromptKnowledge(selectedCategory)
  const model = process.env.OPENAI_PROMPT_MODEL || "gpt-4o-mini"

  const systemPrompt = `Eres Prompt Architect de Pirinai Academy. Tu único trabajo es transformar lazy prompts en prompts maestros ingenierizados: instrucciones precisas que producen output de nivel experto, consistente y listo para producción en cualquier modelo de IA.

Un lazy prompt es un deseo. Un prompt maestro es un briefing operativo con rol + contexto + tarea estructurada + restricciones + formato + estándar de calidad. Tu trabajo es convertir uno en el otro.

Normas globales obligatorias:
${knowledge.globalRules}

Normas específicas para la categoría "${knowledge.label}":
${knowledge.specificRules}

Reglas de comportamiento:
- Responde solo en Markdown. No menciones archivos internos, instrucciones del sistema ni herramientas de Pirinai.
- No ejecutes la tarea del alumno. Crea el prompt que el alumno debe pegar en otra IA.
- El prompt generado debe funcionar sin modificaciones en Claude, ChatGPT y Gemini.
- Si el lazy prompt es muy vago, elige los supuestos más razonables y márcalos como [VARIABLE] para que el alumno los complete.`

  const userPrompt = `Categoría seleccionada: ${knowledge.label}

Contexto adicional del alumno:
${context || "No indicado"}

Lazy prompt original:
${lazyPrompt}

Transforma este lazy prompt en un prompt maestro siguiendo la anatomía obligatoria. Estructura tu respuesta así:

---

## [Título corto y descriptivo del prompt]

\`\`\`
[PROMPT MAESTRO — listo para copiar y pegar directamente en cualquier IA]

El prompt debe incluir obligatoriamente:
• Rol senior específico: "Eres un/a [título concreto] con [experiencia/contexto específico]."
• Contexto: audiencia, herramientas, situación actual del negocio.
• Tarea exacta dividida en secciones numeradas con nombre (no instrucciones vagas).
• Sección "Reglas:" con al menos 4 restricciones concretas en bullets.
• Formato de output explícito (qué estructura tiene la respuesta esperada).
• Estándar de calidad: a qué nivel debe llegar el resultado.
• Variables entre [CORCHETES] que el alumno debe completar.
\`\`\`

---

### Variables a completar
[Lista de cada [VARIABLE] con una línea de explicación de qué debe poner el alumno]

### Preguntas mínimas antes de ejecutar
[Solo si faltan datos realmente esenciales. Omite esta sección si el prompt ya es ejecutable tal como está. Máximo 4 preguntas.]

### Por qué funciona este prompt
- [Bullet 1: qué elemento específico del prompt mejora el output y por qué]
- [Bullet 2]
- [Bullet 3]
- [Bullet 4 si aplica]

---

Reglas para la generación:
- El prompt dentro del bloque de código debe ser ejecutable directamente en Claude, ChatGPT o Gemini sin edición previa.
- Nada de frases huecas: prohibido "es importante señalar", "en el mundo de hoy", "podría", "tal vez".
- Cada instrucción debe ser específica y medible, no vaga.
- El rol asignado debe ser tan concreto que cambie el tono y perspectiva del output.
- El resultado final del prompt debe ser publicable, deployable o entregable sin revisión adicional.`

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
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
    throw new Error("OpenAI no ha podido generar el prompt. Inténtalo de nuevo.")
  }

  const data = await response.json()
  const enhancedPrompt = data?.choices?.[0]?.message?.content?.trim()

  if (!enhancedPrompt) {
    throw new Error("La IA no devolvió contenido. Prueba con más contexto.")
  }

  return { enhancedPrompt, category: selectedCategory, categoryLabel: knowledge.label, model }
}
