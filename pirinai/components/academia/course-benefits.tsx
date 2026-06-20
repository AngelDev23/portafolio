"use client"

import { 
  Workflow, 
  BookOpen, 
  Lightbulb, 
  Users, 
  Target, 
  FolderOpen,
  Layers
} from "lucide-react"

const benefits = [
  {
    icon: Workflow,
    title: "Workflows curados",
    description: "Filtramos las herramientas para que no pierdas tiempo probando plataformas infinitas."
  },
  {
    icon: BookOpen,
    title: "Librería de prompts",
    description: "Acceso a prompts de nuestra librería interna, adaptados al curso y especialización."
  },
  {
    icon: Lightbulb,
    title: "Trucos y atajos",
    description: "Tips prácticos de ejecución, no solo teoría."
  },
  {
    icon: Users,
    title: "Comunidad de estudiantes",
    description: "Acceso a una comunidad privada donde aprender, preguntar y ver lo que otros construyen."
  },
  {
    icon: Target,
    title: "Dojo Challenge con IA",
    description: "Cada bloque incluye un reto práctico revisado por un profesor IA."
  },
  {
    icon: FolderOpen,
    title: "Casos prácticos por nicho",
    description: "No aprendes en abstracto. Sigues ejemplos reales adaptados a tu mercado."
  },
  {
    icon: Layers,
    title: "Secciones opcionales",
    description: "Algunas lecciones incluyen 'Profundiza' para quienes quieran más detalle sin frenar la ruta práctica."
  }
]

export function CourseBenefits() {
  return (
    <section className="w-full max-w-4xl mx-auto mt-20">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Qué incluye cada curso
        </h2>
        <p className="text-sm text-muted-foreground">
          No solo obtienes lecciones. Obtienes acceso a prompts, workflows y recursos probados.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon
          return (
            <div
              key={benefit.title}
              className="group flex items-start gap-4 p-4 rounded-xl bg-foreground/5 border border-foreground/5 transition-all duration-300 hover:border-foreground/15 hover:bg-foreground/8 animate-fade-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
