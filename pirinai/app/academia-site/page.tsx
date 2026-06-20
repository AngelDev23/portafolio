import type { Metadata } from "next"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import HomeClient from "./home-client"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/",
    title: "Pirinai Academy — Aprende IA sin perder el tiempo",
    description:
      "Deja de probar 500 herramientas. Aprende workflows de IA curados, stacks reales y prompts útiles. Cursos express y tracks completos en español.",
  })
}

export default function Page() {
  return <HomeClient />
}
