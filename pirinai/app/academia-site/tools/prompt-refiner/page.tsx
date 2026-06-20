import type { Metadata } from "next"
import { PromptEnhancerTool } from "@/components/academia/prompt-enhancer-tool"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/tools/prompt-refiner",
    title: "Prompt Refiner | Pirinai Academy",
    description:
      "Convierte lazy prompts en prompts maestros usando las normas curadas de Pirinai Academy.",
    noindex: true,
  })
}

export default function PromptRefinerPage() {
  return <PromptEnhancerTool />
}
