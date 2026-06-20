"use client"

import { Swords, CheckCircle2 } from "lucide-react"

export function DojoChallenge() {
  return (
    <section className="w-full max-w-3xl mx-auto mt-16">
      <div className="relative rounded-2xl p-8 bg-gradient-to-br from-primary/10 via-accent/5 to-chart-2/10 border border-foreground/10 overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-0 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Swords className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Dojo Challenges</h2>
          </div>

          <p className="text-muted-foreground mb-6">
            Cada bloque importante termina con un Dojo Challenge para que construyas, apliques y valides lo aprendido.
          </p>

          <div className="space-y-3">
            {[
              "Ejercicios prácticos con entregables concretos",
              "Retos basados en casos de uso reales",
              "Feedback estructurado mediante profesor IA",
              "Ejecución, no consumo pasivo de videos"
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3 text-sm text-foreground/80">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
