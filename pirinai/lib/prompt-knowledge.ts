import fs from "node:fs/promises"
import path from "node:path"

export type PromptCategory =
  | "auto"
  | "automation"
  | "ai-agent"
  | "app-builder"
  | "video-content"
  | "ads-marketing"
  | "data-reporting"
  | "educational-content"
  | "image-design"

type KnowledgeRule = {
  id: Exclude<PromptCategory, "auto">
  label: string
  file: string
  keywords: string[]
}

export const promptKnowledgeRules: KnowledgeRule[] = [
  {
    id: "automation",
    label: "Automatizaciones",
    file: "automation.md",
    keywords: [
      "automatiza",
      "automatización",
      "automation",
      "workflow",
      "make",
      "n8n",
      "zapier",
      "crm",
      "backoffice",
      "webhook",
      "integración",
      "soporte",
      "ventas",
    ],
  },
  {
    id: "ai-agent",
    label: "Agentes IA",
    file: "ai-agent.md",
    keywords: [
      "agente",
      "agent",
      "chatbot",
      "asistente",
      "empleado digital",
      "sdr",
      "copiloto",
      "whatsapp",
      "soporte",
      "memoria",
      "tool",
    ],
  },
  {
    id: "app-builder",
    label: "Apps, webs y tools",
    file: "app-builder.md",
    keywords: [
      "app",
      "saas",
      "web",
      "landing",
      "dashboard",
      "mvp",
      "react",
      "next",
      "supabase",
      "software",
      "herramienta",
      "tool",
    ],
  },
  {
    id: "video-content",
    label: "Vídeos y contenido",
    file: "video-content.md",
    keywords: [
      "vídeo",
      "video",
      "reel",
      "tiktok",
      "short",
      "ugc",
      "avatar",
      "guion",
      "storyboard",
      "influencer",
      "contenido",
      "anuncio",
    ],
  },
  {
    id: "ads-marketing",
    label: "Ads y marketing",
    file: "ads-marketing.md",
    keywords: [
      "ads",
      "anuncios",
      "campaña",
      "marketing",
      "copy",
      "funnel",
      "email",
      "meta",
      "google ads",
      "lead",
      "ventas",
      "posicionamiento",
    ],
  },
  {
    id: "data-reporting",
    label: "Datos y reporting",
    file: "data-reporting.md",
    keywords: [
      "datos",
      "data",
      "dashboard",
      "reporte",
      "reporting",
      "sql",
      "analytics",
      "métricas",
      "metricas",
      "kpi",
      "excel",
      "sheets",
      "csv",
      "tabla",
    ],
  },
  {
    id: "educational-content",
    label: "Contenido educativo",
    file: "educational-content.md",
    keywords: [
      "clase",
      "curso",
      "lección",
      "leccion",
      "tutorial",
      "newsletter",
      "post",
      "contenido",
      "documentación",
      "documentacion",
      "sop",
      "checklist",
      "temario",
    ],
  },
  {
    id: "image-design",
    label: "Imagen y diseño",
    file: "image-design.md",
    keywords: [
      "imagen",
      "diseño",
      "diseno",
      "midjourney",
      "dall-e",
      "flux",
      "stable diffusion",
      "thumbnail",
      "mockup",
      "creatividad",
      "banner",
      "hero",
      "visual",
    ],
  },
]

export function resolvePromptCategory(
  category: PromptCategory,
  lazyPrompt: string,
): Exclude<PromptCategory, "auto"> {
  if (category !== "auto") return category

  const normalized = lazyPrompt.toLowerCase()
  const scores = promptKnowledgeRules.map((rule) => ({
    id: rule.id,
    score: rule.keywords.reduce(
      (total, keyword) => total + (normalized.includes(keyword) ? 1 : 0),
      0,
    ),
  }))

  scores.sort((a, b) => b.score - a.score)
  return scores[0]?.score ? scores[0].id : "app-builder"
}

export async function loadPromptKnowledge(
  category: Exclude<PromptCategory, "auto">,
) {
  const root = path.join(process.cwd(), "prompt-knowledge")
  const globalPath = path.join(root, "global.md")
  const rule = promptKnowledgeRules.find((item) => item.id === category)
  const specificPath = path.join(root, rule?.file ?? "app-builder.md")

  const [globalRules, specificRules] = await Promise.all([
    fs.readFile(globalPath, "utf8"),
    fs.readFile(specificPath, "utf8"),
  ])

  return {
    category,
    label: rule?.label ?? "Apps, webs y tools",
    globalRules,
    specificRules,
  }
}