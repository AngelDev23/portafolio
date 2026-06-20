"use client"

import { useState } from "react"
import { NeuralBackground } from "@/components/academia/neural-background"
import { Header } from "@/components/academia/header"
import { OrbitalHero } from "@/components/academia/orbital-hero"
import { ContentCreation } from "@/components/academia/content-creation"
import { LatestCourses } from "@/components/academia/latest-courses"
import { SmartSearch } from "@/components/academia/smart-search"
import { RecommendationPanel } from "@/components/academia/recommendation-panel"
import { UseCaseGrid } from "@/components/academia/use-case-grid"
import { CoursesSection } from "@/components/academia/courses-section"
import { StudentMaterials } from "@/components/academia/student-materials"
import { TeamSection } from "@/components/academia/team-section"
import { AcademyStats } from "@/components/academia/academy-stats"
import { Footer } from "@/components/academia/footer"
import { DepositModal } from "@/components/academia/deposit-modal"
import { FinalCTA } from "@/components/academia/final-cta"
import { ToolsPreview } from "@/components/academia/tools-preview"
import { FullBleedBand, GRAD_MVC, DEV, M, C } from "@/components/academia/glass-kit"
import { Check, X } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
import { CursorFX } from "@/components/academia/cursor-fx"
import { Reveal } from "@/components/academia/reveal"
import { MagneticButton } from "@/components/academia/magnetic-button"

export default function HomeClient() {
  const [searchQuery, setSearchQuery] = useState("")
  const [showRecommendation, setShowRecommendation] = useState(false)
  const [activeQuery, setActiveQuery] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<"lifetime" | "monthly">("lifetime")

  const handleSearch = (query: string) => {
    setActiveQuery(query)
    setShowRecommendation(true)
  }

  const handleUseCaseSelect = (query: string) => {
    setSearchQuery(query)
    setActiveQuery(query)
    setShowRecommendation(true)
  }

  const handleCloseRecommendation = () => {
    setShowRecommendation(false)
  }

  const openModal = (plan: "lifetime" | "monthly") => {
    setSelectedPlan(plan)
    setShowModal(true)
  }

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      {/* Custom cursor (desktop, puntero fino) */}
      <CursorFX />
      {/* Fondo general: nebulosa de plasma WebGL (scroll + ratón reactivo) */}
      <NeuralBackground />

      {/* Content */}
      <div className="relative z-10">
        <Header />

        {/* Full-bleed hero */}
        <OrbitalHero />

        {/* Creación de contenido con IA */}
        <ContentCreation />

        {/* Catálogo express — últimos cursos */}
        <LatestCourses />

        <main className="pt-12 pb-0 px-6">
          <div className="max-w-7xl mx-auto">
            {/* Tools preview — herramientas privadas para alumnos */}
            <section className="mb-20 sm:mb-24">
              <ToolsPreview />
            </section>

            <Reveal className="mb-10 text-center">
              <h2 className="mb-5 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Una muestra de lo que aprenderás a hacer
              </h2>
              {/* Smart Search */}
              <SmartSearch
                value={searchQuery}
                onChange={setSearchQuery}
                onSearch={handleSearch}
              />
            </Reveal>

            {/* Recommendation Panel */}
            {showRecommendation && (
              <div className="mb-16">
                <RecommendationPanel
                  query={activeQuery}
                  onClose={handleCloseRecommendation}
                />
              </div>
            )}

            {/* Use Case Grid */}
            <section>
              <UseCaseGrid onSelect={handleUseCaseSelect} />
            </section>

            {/* Courses Section */}
            <section id="courses" className="mb-12 scroll-mt-28 sm:mb-16">
              <CoursesSection />
            </section>

            {/* Pricing */}
            <FullBleedBand label="❯ acceso // cohorte actual" scheme="spotlight" blobs={[M, "#A855F7", C]}>
              <DevLabel name="PricingSection" />
              <style>{`@keyframes pr-pulse{0%,100%{box-shadow:0 10px 24px -8px rgba(255,26,140,0.5)}50%{box-shadow:0 14px 36px -6px rgba(255,26,140,0.92)}}@media (prefers-reduced-motion:reduce){.pr-cta{animation:none}}`}</style>
              <Reveal className="text-center" variant="blur">
                <h2 className="font-display text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">Únete a los 50 alumnos de esta cohorte</h2>
                <p className="mx-auto mt-4 max-w-xl text-lg text-foreground/65">
                  Empieza a dominar IA para tu negocio hoy. Sin perder tiempo. Sin humo.
                </p>
              </Reveal>

              <div className="mx-auto mt-10 grid max-w-4xl items-stretch gap-6 md:grid-cols-2">
                {/* #29 — TICKET troquelado (magenta) */}
                <Reveal className="relative" variant="left">
                  <div className="absolute -right-2 -top-3 z-20 -rotate-6 rounded-[3px] border border-[#b8930f] bg-[#F5C518] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-black shadow-[0_3px_8px_rgba(0,0,0,0.5)]">★ MEJOR VALOR</div>
                  <article className="relative flex h-full flex-col overflow-hidden rounded-2xl" style={{ background: "#0d0a16", boxShadow: `0 20px 44px -20px rgba(0,0,0,0.9), 0 0 0 1px ${M}55` }}>
                    <div className="h-1.5 w-full" style={{ background: GRAD_MVC }} />
                    <div className="px-7 pt-6">
                      <h3 className="font-display text-2xl font-bold text-foreground">Acceso de por vida</h3>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground/45">Lista de espera abierta</p>
                    </div>
                    <div className="relative my-5"><div className="border-t border-dashed border-white/25" /><span className="absolute -left-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-[#0A0418]" /><span className="absolute -right-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-[#0A0418]" /></div>
                    <div className="flex flex-1 flex-col px-7 pb-7">
                      <ul className="mb-6 space-y-2.5">
                        {["Acceso ilimitado de por vida", "Todos los tracks (Automations + Apps + Ads)", "Actualizaciones continuas incluidas", "Comunidad privada", "Librería de prompts", "Dojo Challenges con IA"].map((f) => (
                          <li key={f} className="flex items-start gap-2 text-sm text-foreground/85"><Check className="mt-0.5 size-4 flex-shrink-0" style={{ color: M }} /><span>{f}</span></li>
                        ))}
                      </ul>
                      <MagneticButton onClick={() => openModal("lifetime")} strength={0.35} className="pr-cta mt-auto w-full rounded-lg py-3.5 text-sm font-bold uppercase tracking-wide text-white" style={{ background: "linear-gradient(180deg, #FF1A8C 0%, #B8006A 100%)", animation: "pr-pulse 2.4s ease-in-out infinite" }}>Únete a la lista de espera</MagneticButton>
                      <div className="mt-4 flex items-center justify-between"><div aria-hidden className="h-6 w-24" style={{ backgroundImage: "repeating-linear-gradient(90deg, #F4F1F7 0 2px, transparent 2px 4px, #F4F1F7 4px 5px, transparent 5px 9px)" }} /><span className="font-mono text-[9px] tracking-[0.2em] text-foreground/40">PIRINAI{DEV ? "·#29" : ""}·2026</span></div>
                    </div>
                  </article>
                </Reveal>

                {/* #30 — PANEL de máquina (cian) */}
                <Reveal as="article" variant="right" className="relative flex h-full flex-col rounded-2xl border border-[#8a8d96]/25 p-5" style={{ background: "linear-gradient(160deg, #0c1418, #0a0714)", boxShadow: "0 20px 44px -20px rgba(0,0,0,0.9)" }}>
                  <div className="mb-4 overflow-hidden rounded-lg p-2" style={{ background: "linear-gradient(180deg, #1a2228, #10161a)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }}>
                    <div className="relative overflow-hidden rounded-md px-4 py-3" style={{ background: `linear-gradient(160deg, ${C}, #017a96)`, boxShadow: "inset 0 0 18px rgba(0,0,0,0.35)" }}>
                      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.3), transparent)" }} />
                      <div className="relative flex items-center justify-between"><h3 className="font-display text-xl font-bold text-white">Suscripción mensual</h3><span className="size-2 rounded-full bg-white shadow-[0_0_8px_#fff]" /></div>
                    </div>
                  </div>
                  <ul className="mb-6 space-y-2.5">
                    {([["Acceso mientras estés suscrito", true], ["Todos los tracks", true], ["Actualizaciones continuas", true], ["Comunidad privada", true], ["Librería de prompts", true], ["Dojo Challenges con IA", true], ["Cancela cuando quieras", false]] as [string, boolean][]).map(([f, inc]) => (
                      <li key={f} className={`flex items-start gap-2 text-sm ${inc ? "text-foreground/85" : "text-foreground/40"}`}>{inc ? <Check className="mt-0.5 size-4 flex-shrink-0" style={{ color: C }} /> : <X className="mt-0.5 size-4 flex-shrink-0 text-foreground/40" />}<span>{f}</span></li>
                    ))}
                  </ul>
                  <MagneticButton onClick={() => openModal("monthly")} strength={0.3} className="mt-auto w-full rounded-lg border py-3.5 text-sm font-bold uppercase tracking-wide" style={{ borderColor: `${C}66`, color: C, background: "rgba(0,229,255,0.06)" }}>Únete a la lista de espera</MagneticButton>
                </Reveal>
              </div>
            </FullBleedBand>

            {/* Student Materials */}
            <Reveal as="section" variant="up" className="mb-32">
              <StudentMaterials />
            </Reveal>

            {/* Equipo */}
            <Reveal as="section" variant="up" className="mb-32">
              <TeamSection />
            </Reveal>

            {/* Academy Stats */}
            <Reveal as="section" variant="fade" className="mb-12">
              <AcademyStats />
            </Reveal>
          </div>

          {/* Final CTA — aprovecha el padding final con el cohete */}
          <FinalCTA />
        </main>

        <Footer />
      </div>

      <DepositModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        plan={selectedPlan}
        source={`home-${selectedPlan}`}
      />
    </div>
  )
}
