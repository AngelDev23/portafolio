"use client"

import Link from "next/link"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import { LegalCrossLinks } from "@/components/academia/legal-cross-links"

export default function TerminosPage() {
  const pathname = useAcademiaPathname()
  const privacidadHref = resolveAcademiaBrowseHref(pathname, "/privacidad")
  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      {/* Header */}
      <div className="mb-12">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary mb-3">Legal</p>
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-4">
          Términos del servicio
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          Condiciones que rigen el acceso y uso de Pirinai Academy. Al registrarte o acceder a
          cualquier contenido, aceptas estas condiciones en su totalidad.
        </p>
        <p className="mt-3 text-xs text-muted-foreground/60">Última actualización: mayo 2025</p>
      </div>

      <div className="space-y-6">
        <Section number="1" title="Objeto y alcance">
          Pirinai Academy (en adelante, «la Plataforma») ofrece formación digital, materiales de
          aprendizaje, herramientas de productividad con IA y una comunidad privada orientada a
          profesionales y emprendedores. El acceso a determinadas secciones puede requerir
          registro, verificación de correo electrónico y/o contratación de un plan de pago.
        </Section>

        <Section number="2" title="Cuenta y responsabilidad">
          Eres responsable de mantener la confidencialidad de tus credenciales de acceso. Debes
          proporcionar información verídica durante el registro. Nos reservamos el derecho de
          suspender o cancelar cuentas ante usos abusivos, fraude, suplantación de identidad o
          incumplimiento de estas condiciones, sin derecho a reembolso en esos casos.
        </Section>

        <Section number="3" title="Propiedad intelectual y licencia de uso">
          Todos los contenidos de la Plataforma — incluyendo cursos, vídeos, prompts, código de
          ejemplo y materiales descargables — son propiedad intelectual de Pirinai Academy S.L.
          o de sus licenciantes. Se te concede una licencia limitada, no exclusiva, no
          sublicenciable e intransferible para uso personal o interno de tu negocio. Queda
          expresamente prohibida la redistribución masiva, la reventa o la publicación de los
          materiales fuera de la Plataforma sin autorización escrita.
        </Section>

        <Section number="4" title="Planes y facturación">
          <span>
            Los planes de suscripción mensual y de acceso de por vida se describen en la página
            de precios. La facturación se gestiona a través del proveedor de pago indicado en el
            momento de la compra. Si el pago falla o la suscripción queda inactiva, el acceso al
            contenido premium puede suspenderse sin periodo de gracia, salvo que la normativa
            aplicable establezca lo contrario.
          </span>
          <br /><br />
          <span>
            Las compras de acceso de por vida no son reembolsables una vez se ha activado el
            acceso. Las suscripciones mensuales pueden cancelarse en cualquier momento;
            el acceso se mantiene hasta el fin del periodo ya abonado.
          </span>
        </Section>

        <Section number="5" title="Comunicaciones">
          Te enviaremos correos transaccionales relacionados con tu cuenta (confirmación de
          registro, acceso, seguridad, facturación). Los correos comerciales o de novedades solo
          se enviarán si has dado tu consentimiento explícito, de acuerdo con nuestra{" "}
          <Link href={privacidadHref} className="text-primary underline-offset-4 hover:underline">
            política de privacidad
          </Link>
          .
        </Section>

        <Section number="6" title="Exclusión de garantías y limitación de responsabilidad">
          La Plataforma se ofrece «tal cual» y «según disponibilidad». No garantizamos resultados
          concretos derivados del uso de las herramientas de IA de terceros ni de la aplicación
          de los contenidos. En la máxima medida permitida por la ley, Pirinai Academy S.L.
          excluye la responsabilidad por daños indirectos, lucro cesante o pérdida de datos
          originados por el uso o imposibilidad de uso del servicio.
        </Section>

        <Section number="7" title="Modificaciones">
          Podemos actualizar estas condiciones en cualquier momento. Te notificaremos los cambios
          sustanciales con al menos 15 días de antelación por correo electrónico. El uso
          continuado de la Plataforma tras ese periodo implica la aceptación de las nuevas
          condiciones.
        </Section>

        <Section number="8" title="Ley aplicable y jurisdicción">
          Estas condiciones se rigen por la legislación española. Para cualquier controversia,
          las partes se someten a los juzgados y tribunales de Andorra o, en su defecto, los
          de Barcelona (España), salvo que la normativa de consumo aplicable establezca otro
          fuero.
        </Section>

        <Section number="9" title="Contacto">
          Para dudas o reclamaciones relacionadas con estas condiciones, escribe a{" "}
          <a href="mailto:academy@pirinai.com" className="text-primary underline-offset-4 hover:underline">
            academy@pirinai.com
          </a>
          .
        </Section>
      </div>

      <LegalCrossLinks current="terminos" />
    </main>
  )
}

function Section({
  number,
  title,
  children,
}: {
  number: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex items-start gap-4 mb-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">
          {number}
        </span>
        <h2 className="text-base font-semibold text-foreground pt-0.5">{title}</h2>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground pl-11">{children}</p>
    </section>
  )
}
