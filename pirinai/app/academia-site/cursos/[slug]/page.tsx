import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Zap } from "lucide-react"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAcademyCoursesHref } from "@/lib/academy-url"
import { buildAcademiaMetadata } from "@/lib/seo/metadata"
import { BreadcrumbJsonLd, CourseJsonLd } from "@/lib/seo/jsonld"

type Props = {
  params: Promise<{ slug: string }>
}

function formatPrice(cents: number | null): string | null {
  if (cents === null || cents === undefined) return null
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = createAdminClient()
  const { data: course } = await supabase
    .from("academy_courses")
    .select("name, description, cover_image_url, is_published")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle()

  if (!course) {
    return buildAcademiaMetadata({
      path: `/cursos/${slug}`,
      title: "Curso no encontrado — Pirinai Academy",
      description: "El curso que buscas ya no está disponible.",
      noindex: true,
    })
  }

  return buildAcademiaMetadata({
    path: `/cursos/${slug}`,
    title: `${course.name} — Curso express de IA · Pirinai Academy`,
    description:
      course.description?.slice(0, 160) ??
      `Curso express de ${course.name}. Directo al grano, sin teoría innecesaria. Mañana ya estás ejecutando.`,
    ogImage: course.cover_image_url ?? undefined,
  })
}

export default async function ExpressCourseDetailPage({ params }: Props) {
  const { slug } = await params

  const supabase = createAdminClient()
  const { data: course, error } = await supabase
    .from("academy_courses")
    .select("id, slug, name, description, cover_image_url, price_cents, is_published, created_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle()

  if (error || !course) notFound()

  const price = formatPrice(course.price_cents)
  const path = `/cursos/${course.slug}`

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6">
      <CourseJsonLd
        path={path}
        name={course.name}
        description={
          course.description ??
          `Curso express de ${course.name} en Pirinai Academy.`
        }
        imageUrl={course.cover_image_url}
        priceCents={course.price_cents}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Cursos express", path: "/#courses" },
          { name: course.name, path },
        ]}
      />
      <Link
        href={getAcademyCoursesHref()}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-foreground/55 transition-colors hover:text-foreground sm:text-[10px]"
      >
        <ArrowLeft className="size-4" />
        Volver al catálogo
      </Link>

      {/* Hook */}
      <div className="mt-10 sm:mt-14">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] text-primary sm:text-xs">
          <Zap className="size-3" /> Express
        </span>
        <h1 className="mt-5 text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Si no tienes tiempo para aprender,{" "}
          <span className="gradient-text">este es tu sitio.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base text-foreground/70 sm:text-lg">
          Cursos directos al grano. Lo justo para que mañana ya estés ejecutando, sin
          horas de teoría.
        </p>
      </div>

      {/* Course card */}
      <div className="mt-12 sm:mt-16 overflow-hidden rounded-2xl border border-white/10 bg-foreground/[0.025] backdrop-blur-sm shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
        {course.cover_image_url ? (
          <div className="relative aspect-video w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={course.cover_image_url}
              alt={course.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        ) : (
          <div
            className="aspect-video w-full"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.7 0.18 230 / 0.3), oklch(0.65 0.2 280 / 0.18) 60%, transparent)",
            }}
          />
        )}

        <div className="p-6 sm:p-10">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {course.name}
          </h2>

          {course.description && (
            <p className="mt-4 text-base leading-relaxed text-foreground/75 sm:text-lg">
              {course.description}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            {price ? (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/45 sm:text-xs">
                  Acceso de por vida
                </p>
                <p className="mt-1 text-3xl font-bold text-primary sm:text-4xl">
                  {price}
                </p>
              </div>
            ) : (
              <span className="rounded-full border border-border bg-foreground/[0.04] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Lista de espera abierta
              </span>
            )}

            <Link
              href="#"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-6 py-3 text-base font-semibold text-foreground transition-transform hover:scale-[1.03] sm:text-lg"
            >
              {price ? "Quiero este curso" : "Únete a la lista de espera"}
            </Link>
          </div>
        </div>
      </div>

      {/* TODO: ya lo veremos bien — placeholder para el detalle express
          (puntos clave, capítulos resumidos, sample, FAQ corto, etc.) */}
    </div>
  )
}
