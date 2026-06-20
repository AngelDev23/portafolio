"use client"

import { useState, useEffect } from "react"
import { NeuralBackground } from "@/components/academia/neural-background"
import { ScrollNebulae } from "@/components/academia/scroll-nebulae"
import { Header } from "@/components/academia/header"
import { Footer } from "@/components/academia/footer"
import { DepositModal } from "@/components/academia/deposit-modal"
import {
  Check, X, Zap, Globe, Megaphone,
  Users, Trophy, Rocket, Clock, Target,
  ChevronDown, Play
} from "lucide-react"

export default function VentaPage() {
  const [showFloatingCTA, setShowFloatingCTA] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<'lifetime' | 'monthly'>('lifetime')
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingCTA(window.scrollY > 800)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const openModal = (plan: 'lifetime' | 'monthly') => {
    setSelectedPlan(plan)
    setShowModal(true)
  }

  const faqs = [
    {
      q: "¿Cuánto tiempo tengo acceso?",
      a: "Con el plan lifetime, acceso de por vida + todas las actualizaciones futuras. Con suscripción mensual, mientras mantengas la suscripción activa."
    },
    {
      q: "¿Hay garantía de devolución?",
      a: "No ofrecemos garantía de devolución según la legislación andorrana. Revisa bien el contenido antes de comprar."
    },
    {
      q: "¿Necesito conocimientos previos?",
      a: "No. El curso está diseñado desde cero, pero avanza rápido hacia workflows profesionales."
    },
    {
      q: "¿Cuánto tiempo me tomará completarlo?",
      a: "Depende de tu ritmo. La mayoría completa su track principal en 4-8 semanas dedicando 3-5h/semana."
    },
    {
      q: "¿Qué pasa si tengo dudas?",
      a: "Acceso a comunidad privada + Dojo Challenges con feedback de IA + soporte del equipo."
    },
    {
      q: "¿Puedo pagar con tarjeta?",
      a: "Por ahora solo aceptamos transferencia bancaria para evitar fraudes y reembolsos abusivos de Stripe."
    }
  ]


  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <ScrollNebulae />
      <NeuralBackground />

      <div className="relative z-10">
        <Header />

        {/* HERO */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-6xl mx-auto">
            {/* Scarcity badge */}
            <div className="flex justify-center mb-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-sm font-medium">Solo quedan 50 plazas este mes</span>
              </div>
            </div>

            {/* Headline */}
            <div className="text-center mb-12 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight leading-[1.1]">
                Domina la IA para tu negocio.
                <br />
                <span className="gradient-text">Sin perder tiempo en 500 herramientas.</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                El único curso que filtra el ruido y te enseña <strong className="text-foreground">workflows reales</strong> para automatizaciones, apps y ads con IA.
                <br />
                De la mano de un equipo con <strong className="text-primary">+30M de suscriptores</strong> y años construyendo con IA.
              </p>
            </div>

            {/* Video */}
            <div className="max-w-4xl mx-auto mb-12 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="relative rounded-2xl overflow-hidden gcard aspect-video group cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-8 h-8 text-primary" fill="currentColor" />
                    </div>
                    <p className="text-muted-foreground">Video de presentación del curso</p>
                    <p className="text-xs text-muted-foreground/60 mt-2">Reemplaza con tu video Blob</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 justify-center mb-6 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              <button
                onClick={() => openModal('lifetime')}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-primary via-accent to-chart-2 text-foreground font-semibold text-lg hover:scale-105 transition-transform shadow-lg"
              >
                Únete a la lista de espera
              </button>
              <button
                onClick={() => openModal('monthly')}
                className="px-8 py-4 rounded-xl gcard hover:border-primary/30 text-foreground font-semibold text-lg hover:scale-105 transition-all"
              >
                Plan mensual — Lista de espera
              </button>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              ✓ Actualizaciones continuas · ✓ Comunidad privada · ✓ Workflows curados
            </p>
          </div>
        </section>

        {/* PROBLEMA - Pain Agitation */}
        <section className="py-20 px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
          
          <div className="max-w-6xl mx-auto relative">
            <div className="text-center mb-16">
              <div className="inline-block px-4 py-1 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4 uppercase tracking-wider">
                El Problema
              </div>
              <h2 className="text-4xl font-bold mb-4">¿Te suena familiar?</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-8 rounded-2xl gcard hover:border-primary/20 transition-all group">
                <div className="text-5xl mb-6">🌊</div>
                <h3 className="text-xl font-semibold mb-3">Ahogado en herramientas</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Ves un tutorial nuevo cada día. Probaste 20 herramientas. <strong className="text-foreground">No dominas ninguna.</strong>
                </p>
              </div>

              <div className="p-8 rounded-2xl gcard hover:border-primary/20 transition-all group">
                <div className="text-5xl mb-6">⏰</div>
                <h3 className="text-xl font-semibold mb-3">Pierdes tiempo y dinero</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Pagas suscripciones que apenas usas. Pruebas workflows que no funcionan. <strong className="text-foreground">Tu competencia ya está facturando con IA.</strong>
                </p>
              </div>

              <div className="p-8 rounded-2xl gcard hover:border-primary/20 transition-all group">
                <div className="text-5xl mb-6">🎭</div>
                <h3 className="text-xl font-semibold mb-3">Cursos que venden humo</h3>
                <p className="text-muted-foreground leading-relaxed">
                  "Crea un anuncio perfecto en 30 segundos" — mentira. <strong className="text-foreground">El contenido de calidad toma tiempo, créditos y buenos prompts.</strong>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SOLUTION - 3 TRACKS */}
        <section className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <div className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4 uppercase tracking-wider">
                La Solución
              </div>
              <h2 className="text-4xl font-bold mb-4">1 Curso. 3 Tracks Especializados.</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Elige tu camino según tu negocio. No pierdas tiempo en lo que no necesitas.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {/* Track 1: Automatizaciones */}
              <div className="relative p-8 rounded-2xl gcard hover:border-primary/30 transition-all group">
                <div className="absolute -inset-0.5 rounded-2xl bg-primary/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
                
                <div className="relative">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-xl bg-primary/15 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Zap className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold">Automatizaciones</h3>
                  </div>

                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    Automatiza backoffice, ventas, soporte. Crea empleados digitales que trabajan 24/7.
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Admin y backoffice automatizado</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Ventas y soporte con IA</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Empleados digitales (agentes IA)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Track 2: Apps */}
              <div className="relative p-8 rounded-2xl gcard hover:border-chart-2/30 transition-all group">
                <div className="absolute -inset-0.5 rounded-2xl bg-chart-2/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
                
                <div className="relative">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-xl bg-chart-2/15 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Globe className="w-7 h-7 text-chart-2" />
                    </div>
                    <h3 className="text-2xl font-bold">Apps & Tools</h3>
                  </div>

                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    Construye webs, herramientas internas y MVPs sin ser programador.
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-chart-2 flex-shrink-0 mt-0.5" />
                      <span>Webs de negocio profesionales</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-chart-2 flex-shrink-0 mt-0.5" />
                      <span>Herramientas internas custom</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-chart-2 flex-shrink-0 mt-0.5" />
                      <span>MVPs y apps completas</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Track 3: Ads */}
              <div className="relative p-8 rounded-2xl gcard hover:border-accent/30 transition-all group">
                <div className="absolute -inset-0.5 rounded-2xl bg-accent/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
                
                <div className="relative">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-xl bg-accent/15 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Megaphone className="w-7 h-7 text-accent" />
                    </div>
                    <h3 className="text-2xl font-bold">Ads & Contenido</h3>
                  </div>

                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    Genera anuncios, videos, avatares. Contenido que vende, no relleno genérico.
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span>Inmobiliaria (tours, renders)</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span>Ecommerce y producto</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span>Avatares e influencers IA</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section className="py-20 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Únete a los 50 alumnos de esta cohorte</h2>
              <p className="text-xl text-muted-foreground">
                Empieza a dominar IA para tu negocio hoy. Sin perder tiempo. Sin humo.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Lifetime */}
              <div className="relative p-8 rounded-2xl gcard shadow-[0_0_44px_-12px_#FF1A8C] group hover:scale-105 transition-transform">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-foreground text-xs font-bold uppercase">
                  Mejor valor
                </div>

                <h3 className="text-2xl font-bold mb-2">Acceso de por vida</h3>
                <div className="mb-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                    <span className="size-1.5 rounded-full bg-primary animate-pulse" />
                    Lista de espera abierta
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Acceso ilimitado de por vida</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Todos los tracks (Automations + Apps + Ads)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Actualizaciones continuas incluidas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Comunidad privada</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Librería de prompts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Dojo Challenges con IA</span>
                  </li>
                </ul>

                <button
                  onClick={() => openModal('lifetime')}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-foreground font-semibold text-lg hover:scale-105 transition-transform"
                >
                  Únete a la lista de espera
                </button>
              </div>

              {/* Monthly */}
              <div className="relative p-8 rounded-2xl gcard group hover:scale-105 transition-transform">
                <h3 className="text-2xl font-bold mb-2">Suscripción mensual</h3>
                <div className="mb-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-foreground/[0.04] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-muted-foreground/60 animate-pulse" />
                    Lista de espera abierta
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Acceso mientras estés suscrito</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Todos los tracks</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Actualizaciones continuas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Comunidad privada</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Librería de prompts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Dojo Challenges con IA</span>
                  </li>
                  <li className="flex items-start gap-2 text-muted-foreground">
                    <X className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span>Cancela cuando quieras</span>
                  </li>
                </ul>

                <button
                  onClick={() => openModal('monthly')}
                  className="w-full py-4 rounded-xl gcard hover:border-primary/30 text-foreground font-semibold text-lg hover:scale-105 transition-all"
                >
                  Únete a la lista de espera
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Preguntas frecuentes</h2>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div
                  key={i}
                  className="p-6 rounded-xl gcard hover:border-primary/20 transition-all cursor-pointer"
                  onClick={() => setExpandedFAQ(expandedFAQ === i ? null : i)}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{faq.q}</h3>
                    <ChevronDown className={`w-5 h-5 transition-transform ${expandedFAQ === i ? 'rotate-180' : ''}`} />
                  </div>
                  {expandedFAQ === i && (
                    <p className="mt-4 text-muted-foreground leading-relaxed">{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 px-6 text-center">
          <div className="max-w-4xl mx-auto p-12 rounded-2xl gcard">
            <h2 className="text-4xl font-bold mb-4">
              No esperes más. Empieza hoy.
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Plazas limitadas. Te avisamos en cuanto abramos la próxima cohorte.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={() => openModal('lifetime')}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-foreground font-semibold text-lg hover:scale-105 transition-transform"
              >
                Únete a la lista de espera
              </button>
              <button
                onClick={() => openModal('monthly')}
                className="px-8 py-4 rounded-xl gcard hover:border-primary/30 text-foreground font-semibold text-lg hover:scale-105 transition-all"
              >
                Plan mensual — Lista de espera
              </button>
            </div>
          </div>
        </section>

        <Footer />
      </div>

      {/* Floating CTA */}
      {showFloatingCTA && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 glass-strong border-t border-border backdrop-blur-xl animate-fade-in-up">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="font-semibold">Pirinai Academy - IA para tu negocio</p>
              <p className="text-sm text-muted-foreground">Solo quedan 50 plazas</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => openModal('lifetime')}
                className="px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-accent text-foreground font-semibold hover:scale-105 transition-transform"
              >
                Únete a la lista
              </button>
            </div>
          </div>
        </div>
      )}

      <DepositModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        plan={selectedPlan}
        source={`venta-${selectedPlan}`}
      />
    </div>
  )
}
