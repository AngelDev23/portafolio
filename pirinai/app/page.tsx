import { SkiScene } from "@/components/ski-scene";
import { ContactForm } from "@/components/contact-form";
import { DotText } from "@/components/dot-text";
import { DotButton } from "@/components/dot-button";
import { getAcademyDisplayHost, getAcademyMarketingHref } from "@/lib/academy-url";

export default function Home() {
  const academyHref = getAcademyMarketingHref();
  const academyIsExternal = academyHref.startsWith("http");
  const academyDisplayHost = getAcademyDisplayHost();

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <SkiScene />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-foreground/10 backdrop-blur-sm border border-foreground/20 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 text-foreground"
              >
                <path
                  d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 17L12 22L22 17"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 12L12 17L22 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-foreground font-medium tracking-tight">
              Pirinai
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a
              href="#servicios"
              className="hover:text-foreground transition-colors"
            >
              Servicios IA
            </a>
            <a
              href="#academia"
              className="hover:text-foreground transition-colors"
            >
              Academia
            </a>
            <a
              href="#contacto"
              className="hover:text-foreground transition-colors"
            >
              Contacto
            </a>
            <a
              href={academyHref}
              target={academyIsExternal ? "_blank" : undefined}
              rel={academyIsExternal ? "noopener noreferrer" : undefined}
              className="px-4 py-2 rounded-lg bg-academy text-white font-medium hover:opacity-90 transition-opacity"
            >
              Ir a la Academia
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-foreground/5 backdrop-blur-sm border border-foreground/10 text-sm text-muted-foreground mb-8">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            Servicios de IA desde Andorra
          </div>

          <div className="flex flex-col items-center mb-6">
            <DotText
              text="Soluciones de inteligencia"
              fontSize={64}
              dotSize={2.5}
              dotSpacing={5}
              color="rgba(255, 255, 255, 0.95)"
              className="hidden lg:block"
            />
            <DotText
              text="artificial para tu empresa"
              fontSize={64}
              dotSize={2.5}
              dotSpacing={5}
              color="rgba(255, 255, 255, 0.95)"
              className="hidden lg:block"
            />
            {/* Mobile/tablet fallback */}
            <h1 className="lg:hidden text-4xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight text-balance">
              Soluciones de inteligencia
              <br />
              <span className="text-muted-foreground">artificial para tu empresa</span>
            </h1>
          </div>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-pretty">
            Desarrollamos chatbots, automatizaciones y soluciones de IA generativa
            personalizadas para impulsar tu negocio.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <DotButton href="#contacto" variant="primary">
              Solicitar presupuesto
            </DotButton>
            <DotButton href="#servicios" variant="secondary">
              Ver servicios
            </DotButton>
          </div>
        </div>

        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce">
          <svg
            className="w-6 h-6 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>
      </section>

      {/* Services Section */}
      <section id="servicios" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
              Servicios de IA
            </div>
            <div className="flex justify-center mb-4">
              <DotText
                text="Servicios de IA para empresas"
                fontSize={48}
                dotSize={2.5}
                dotSpacing={5}
                color="rgba(255, 255, 255, 0.95)"
                className="hidden md:block"
              />
              <h2 className="md:hidden text-3xl font-bold text-foreground text-balance">
                Servicios de IA para empresas
              </h2>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
              Implementamos soluciones de inteligencia artificial a medida para
              optimizar procesos y crear nuevas oportunidades de negocio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Chatbots inteligentes",
                description:
                  "Asistentes conversacionales que atienden clientes, responden preguntas y automatizan soporte 24/7.",
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                ),
              },
              {
                title: "Automatizaciones",
                description:
                  "Workflows inteligentes que conectan sistemas, procesan datos y eliminan tareas repetitivas.",
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                ),
              },
              {
                title: "Soluciones a medida",
                description:
                  "Desarrollo de aplicaciones de IA personalizadas según las necesidades específicas de tu negocio.",
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                ),
              },
            ].map((service, index) => (
              <div
                key={index}
                className="group p-8 rounded-2xl bg-card/30 backdrop-blur-sm border border-border/50 hover:border-accent/30 transition-all hover:bg-card/50"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-6 group-hover:bg-accent/20 transition-all">
                  <svg
                    className="w-6 h-6 text-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {service.icon}
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {service.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <DotButton href="#contacto" variant="primary">
              Consultar proyecto
            </DotButton>
          </div>
        </div>
      </section>

      {/* Academia Section */}
      <section id="academia" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-3xl bg-academy/5 border border-academy/20 p-8 md:p-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-academy/10 text-academy text-sm font-medium mb-6">
                  Formacion en IA
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6 text-balance">
                  Academia Pirinai
                </h2>
                <p className="text-lg text-muted-foreground mb-6 text-pretty">
                  Aprende inteligencia artificial con cursos practicos impartidos
                  por profesionales. Desde los fundamentos hasta aplicaciones
                  avanzadas para tu trabajo o negocio.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    "Cursos de IA para principiantes y avanzados",
                    "Formacion practica con proyectos reales",
                    "Certificaciones reconocidas",
                    "Acceso a comunidad de estudiantes",
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3 text-muted-foreground">
                      <svg
                        className="w-5 h-5 text-academy flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href={academyHref}
                  target={academyIsExternal ? "_blank" : undefined}
                  rel={academyIsExternal ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-academy text-white font-medium hover:opacity-90 transition-opacity"
                >
                  Ir a Academia Pirinai
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </a>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-academy/10 border border-academy/20 p-8 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-academy/20 flex items-center justify-center">
                      <svg
                        className="w-10 h-10 text-academy"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M12 14l9-5-9-5-9 5 9 5z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"
                        />
                      </svg>
                    </div>
                    <p className="text-xl font-medium text-foreground mb-2">
                      Cursos de IA
                    </p>
                    <p className="text-muted-foreground">
                      {academyDisplayHost}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contacto" className="relative py-32 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
              Contacto
            </div>
            <div className="flex justify-center mb-4">
              <DotText
                text="Hablemos de tu proyecto"
                fontSize={48}
                dotSize={2.5}
                dotSpacing={5}
                color="rgba(255, 255, 255, 0.95)"
                className="hidden md:block"
              />
              <h2 className="md:hidden text-3xl font-bold text-foreground text-balance">
                Hablemos de tu proyecto
              </h2>
            </div>
            <p className="text-muted-foreground text-lg text-pretty">
              Cuentanos que necesitas y te ayudamos a encontrar la solucion de IA
              adecuada para tu empresa.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-card/30 backdrop-blur-sm border border-border/50">
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-6 border-t border-border/50">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-foreground/10 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4 text-foreground"
                >
                  <path
                    d="M12 2L2 7L12 12L22 7L12 2Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M2 17L12 22L22 17"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span className="text-sm text-muted-foreground">
                Pirinai © 2026
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                Servicios de IA
              </span>
              <span className="text-muted-foreground/30">|</span>
              <a
                href={academyHref}
                target={academyIsExternal ? "_blank" : undefined}
                rel={academyIsExternal ? "noopener noreferrer" : undefined}
                className="text-sm text-academy hover:text-academy/80 transition-colors"
              >
                Academia Pirinai
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
