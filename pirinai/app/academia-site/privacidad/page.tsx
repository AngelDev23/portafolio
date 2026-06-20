import type { Metadata } from "next"
import { CookiePreferencesLink } from "@/components/consent/cookie-preferences-link"
import { LegalCrossLinks } from "@/components/academia/legal-cross-links"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"

export async function generateMetadata(): Promise<Metadata> {
  return buildAcademiaMetadata({
    path: "/privacidad",
    title: "Política de privacidad — Pirinai Academy",
    description:
      "Cómo trata Pirinai Academy tus datos personales conforme al RGPD y la legislación española. Proveedores, finalidades, derechos y gestión de cookies.",
  })
}

export default function PrivacidadPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      {/* Header */}
      <div className="mb-12">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary mb-3">Legal</p>
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-4">
          Política de privacidad
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          Información sobre cómo Pirinai Academy trata tus datos personales de conformidad con
          el Reglamento General de Protección de Datos (RGPD) y la legislación española aplicable
          (LSSI-CE y LOPDGDD).
        </p>
        <p className="mt-3 text-xs text-muted-foreground/60">Última actualización: mayo 2026</p>
      </div>

      <div className="space-y-6">
        <Section title="Responsable del tratamiento">
          Pirinai Academy S.L. — contacto:{" "}
          <a href="mailto:academy@pirinai.com" className="text-primary underline-offset-4 hover:underline">
            academy@pirinai.com
          </a>
          . Domicilio social: Andorra (AD). Puedes ejercer tus derechos o plantear cualquier
          consulta escribiendo a esta dirección.
        </Section>

        <Section title="Datos que tratamos">
          <span className="block mb-2">Tratamos los siguientes datos según el uso que hagas de la Plataforma:</span>
          <ul className="space-y-1.5 list-none">
            <DataItem>
              <strong className="text-foreground/80">Identificación:</strong> dirección de correo
              electrónico utilizada para crear tu cuenta.
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Uso y navegación:</strong> páginas visitadas,
              tiempo de sesión, eventos de interacción, identificadores de cookie y dispositivo,
              dirección IP (anonimizada en analítica). Solo se recogen si das consentimiento
              de la categoría &laquo;Analítica&raquo;.
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Pago y facturación:</strong> gestionados
              íntegramente por el proveedor de cobro (p. ej. Stripe). No almacenamos datos de
              tarjeta en nuestros servidores.
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Preferencias de comunicación y consent:</strong>
              {" "}registro de tus decisiones de consentimiento de cookies (timestamp y versión) y,
              si has optado, suscripción a comunicaciones comerciales.
            </DataItem>
          </ul>
        </Section>

        <Section title="Finalidades y base legal">
          <ul className="space-y-1.5 list-none">
            <DataItem>
              <strong className="text-foreground/80">Prestación del servicio y autenticación</strong>
              {" "}— base: ejecución del contrato.
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Soporte y atención al usuario</strong>
              {" "}— base: ejecución del contrato e interés legítimo.
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Seguridad y prevención del fraude</strong>
              {" "}— base: interés legítimo y cumplimiento de obligaciones legales.
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Analítica web (GA4, Clarity)</strong>
              {" "}— base: consentimiento explícito (categoría &laquo;Analítica&raquo;).
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Medición publicitaria (LinkedIn Insight Tag)</strong>
              {" "}— base: consentimiento explícito (categoría &laquo;Marketing&raquo;).
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Comunicaciones comerciales</strong>
              {" "}— base: consentimiento expreso (puedes retirarlo en cualquier momento).
            </DataItem>
          </ul>
        </Section>

        <Section title="Conservación de los datos">
          Conservamos tus datos mientras tu cuenta esté activa y durante los plazos legales
          aplicables tras su cancelación (en general, hasta 5 años para obligaciones fiscales
          y mercantiles). Los identificadores de analítica se conservan según la política de
          cada proveedor (ver tabla en &laquo;Cookies y servicios de terceros&raquo;). La
          decisión de consentimiento que tomas en el banner se almacena durante un máximo de
          13 meses (límite recomendado por la AEPD); pasado ese plazo, te volveremos a
          preguntar.
        </Section>

        <Section title="Destinatarios y transferencias internacionales">
          <span className="block mb-2">
            Compartimos datos con los siguientes encargados del tratamiento, bajo contrato
            (DPA) y con las garantías adecuadas para transferencias internacionales (cláusulas
            contractuales tipo aprobadas por la Comisión Europea, certificaciones equivalentes
            o adhesión al EU-US Data Privacy Framework cuando aplica):
          </span>
          <ul className="space-y-1.5 list-none">
            <DataItem>
              <strong className="text-foreground/80">Supabase</strong> (hosting de base de datos, autenticación) — UE/EEUU
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Vercel</strong> (hosting de la aplicación, edge network) — EEUU
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Google (GA4)</strong> (analítica web) — EEUU — solo si consientes
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Microsoft (Clarity)</strong> (heatmaps, session replay) — EEUU — solo si consientes
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">LinkedIn (Insight Tag)</strong> (medición publicitaria B2B) — EEUU — solo si consientes
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Stripe</strong> (procesamiento de pagos, cuando aplique) — EEUU
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Proveedor SMTP</strong> (envío de correo transaccional) — UE/EEUU
            </DataItem>
          </ul>
        </Section>

        <Section title="Tus derechos">
          <span className="block mb-2">
            Puedes ejercer los siguientes derechos escribiendo a{" "}
            <a href="mailto:academy@pirinai.com" className="text-primary underline-offset-4 hover:underline">
              academy@pirinai.com
            </a>
            :
          </span>
          <ul className="space-y-1.5 list-none">
            <DataItem>Acceso a tus datos personales</DataItem>
            <DataItem>Rectificación de datos inexactos o incompletos</DataItem>
            <DataItem>Supresión («derecho al olvido»)</DataItem>
            <DataItem>Oposición al tratamiento y limitación del mismo</DataItem>
            <DataItem>Portabilidad de los datos</DataItem>
            <DataItem>Retirada del consentimiento en cualquier momento, sin que ello afecte a la licitud del tratamiento anterior</DataItem>
          </ul>
          <span className="block mt-2">
            También puedes presentar una reclamación ante la Agencia Española de Protección de
            Datos (AEPD) si consideras que el tratamiento de tus datos no es conforme al RGPD.
          </span>
        </Section>

        <Section title="Cookies y servicios de terceros">
          <span className="block mb-3">
            Usamos cookies y tecnologías equivalentes (localStorage, píxeles, tags) agrupadas en
            tres categorías. Las analíticas y de marketing <strong className="text-foreground/80">solo se
            activan tras tu consentimiento explícito</strong> en el banner de cookies. Puedes
            cambiar tu decisión en cualquier momento desde el enlace &laquo;Preferencias de
            cookies&raquo; en el pie de página o aquí mismo:
          </span>

          <div className="my-4">
            <CookiePreferencesLink className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/15 transition-colors" />
          </div>

          <span className="block mt-4 mb-2 font-semibold text-foreground/80">
            Necesarias (siempre activas)
          </span>
          <ul className="space-y-1.5 list-none mb-3">
            <DataItem>
              <strong className="text-foreground/80">Sesión y autenticación</strong> — Supabase auth
              cookies. Sin estas la plataforma no puede funcionar. No requieren consentimiento.
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Preferencia de consentimiento</strong> —
              cookie/localStorage <code className="rounded bg-white/5 px-1 text-[11px]">pirinai_consent</code>
              {" "}para recordar tu decisión durante 13 meses.
            </DataItem>
          </ul>

          <span className="block mt-4 mb-2 font-semibold text-foreground/80">
            Analítica (requiere consentimiento)
          </span>
          <ul className="space-y-1.5 list-none mb-3">
            <DataItem>
              <strong className="text-foreground/80">Google Analytics 4</strong> — proveedor: Google
              Ireland Ltd / Google LLC. Finalidad: medir audiencia, páginas vistas, conversiones.
              Datos: identificadores de cookie, IP anonimizada, eventos de uso. Conservación: hasta
              14 meses. Política:{" "}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
                policies.google.com/privacy
              </a>
            </DataItem>
            <DataItem>
              <strong className="text-foreground/80">Microsoft Clarity</strong> — proveedor:
              Microsoft Corporation. Finalidad: heatmaps y grabación anonimizada de sesión para
              mejorar UX (con enmascarado por defecto de inputs sensibles). Datos: interacciones
              de ratón/teclado, identificador de sesión, IP truncada. Conservación: hasta 13
              meses. Política:{" "}
              <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
                privacy.microsoft.com/privacystatement
              </a>
            </DataItem>
          </ul>

          <span className="block mt-4 mb-2 font-semibold text-foreground/80">
            Marketing (requiere consentimiento)
          </span>
          <ul className="space-y-1.5 list-none mb-3">
            <DataItem>
              <strong className="text-foreground/80">LinkedIn Insight Tag</strong> — proveedor:
              LinkedIn Ireland Unlimited Company. Finalidad: medir efectividad de campañas
              publicitarias B2B y crear audiencias para retargeting en LinkedIn. Datos:
              identificadores de cookie, IP, URL visitada y, si tienes sesión iniciada en
              LinkedIn, vinculación con tu perfil profesional. Conservación: hasta 6 meses.
              Política:{" "}
              <a href="https://www.linkedin.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
                linkedin.com/legal/privacy-policy
              </a>
            </DataItem>
          </ul>

          <span className="block mt-3 text-xs text-muted-foreground/70">
            Sin tu consentimiento explícito, ningún script de las categorías &laquo;Analítica&raquo; o
            &laquo;Marketing&raquo; se carga ni envía datos a sus proveedores. Puedes verificarlo en
            las herramientas de desarrollador de tu navegador (pestaña Red).
          </span>
        </Section>

        <Section title="Decisiones automatizadas y perfilado">
          No tomamos decisiones que produzcan efectos jurídicos sobre ti basadas únicamente en
          tratamiento automatizado. Los datos analíticos se usan de forma agregada para mejorar
          el producto, no para evaluarte como persona.
        </Section>

        <Section title="Modificaciones">
          Podemos actualizar esta política cuando sea necesario. Si los cambios afectan a las
          finalidades, los proveedores o las bases legales que requieren tu consentimiento,
          invalidaremos el consent anterior y te lo solicitaremos de nuevo en el banner. El
          resto de cambios se notificarán por correo electrónico con un mínimo de 15 días de
          antelación.
        </Section>
      </div>

      <LegalCrossLinks current="privacidad" />
    </main>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h2 className="text-base font-semibold text-foreground mb-3">{title}</h2>
      <div className="text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  )
}

function DataItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/60" />
      <span>{children}</span>
    </li>
  )
}
