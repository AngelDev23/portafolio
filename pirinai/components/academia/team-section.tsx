"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { DevLabel } from "@/components/dev-label"

type Accent =
  | "primary"
  | "violet"
  | "cyan"
  | "emerald"
  | "pink"
  | "amber"
  | "indigo"
  | "rose"

type Member = {
  /** Identificador estable que matchea team_member_photos.slug (DB) y el slug
   *  usado por el admin (/academia-site/admin → uploadTeamPhoto). */
  slug: string
  name: string
  role: string
  bio?: string
  /** Fallback estático opcional (ruta a /public). En producción se usa la URL de
   *  Blob escrita en team_member_photos por el admin panel. */
  photo?: string
  accent: Accent
}

const TEAM: Member[] = [
  {
    slug: "victor-founder",
    name: "Víctor",
    role: "Founder · Automatizador",
    bio: "13 años en digital y +11.000M visitas. Lleva el frente de automatizaciones con IA.",
    accent: "primary",
  },
  {
    slug: "angel",
    name: "Ángel",
    role: "Lead Developer",
    bio: "Construye los productos del equipo. Apps con +1M descargas en el mercado.",
    accent: "cyan",
  },
  {
    slug: "jorge",
    name: "Jorge",
    role: "Lead Animator",
    bio: "+20 años en animación. Reconvertido a workflows con IA en 2 años.",
    accent: "pink",
  },
  {
    slug: "christofer",
    name: "Christofer",
    role: "Senior Animator",
    bio: "Producción audiovisual con sistemas agénticos en pipeline diario.",
    accent: "violet",
  },
  {
    slug: "victor-eng",
    name: "Víctor",
    role: "AI Engineer",
    bio: "Supervisión técnica. En contacto diario con la IA en producción.",
    accent: "emerald",
  },
  {
    slug: "albert",
    name: "Albert",
    role: "AI Engineer",
    bio: "Sistemas agénticos en producción. Arquitectura de pipelines.",
    accent: "amber",
  },
  {
    slug: "oscar",
    name: "Óscar",
    role: "AI Engineer · Autofundador",
    bio: "Cofundador del equipo. Ingeniería de plataforma e infraestructura agéntica desde día uno.",
    accent: "indigo",
  },
  {
    slug: "jesus",
    name: "Jesús",
    role: "SEO & GEO Expert",
    bio: "Posicionamiento en buscadores tradicionales y en buscadores generativos (ChatGPT, Perplexity). Que te encuentren, vengan de donde vengan.",
    accent: "rose",
  },
]

/** RGB tuples + clases tailwind por accent. */
const ACCENT: Record<
  Accent,
  { rgb: string; roleText: string; borderHover: string }
> = {
  primary: { rgb: "59, 130, 246", roleText: "text-sky-300", borderHover: "hover:border-sky-400/40" },
  violet:  { rgb: "139, 92, 246", roleText: "text-violet-300", borderHover: "hover:border-violet-400/40" },
  cyan:    { rgb: "6, 182, 212",  roleText: "text-cyan-300",   borderHover: "hover:border-cyan-400/40" },
  emerald: { rgb: "16, 185, 129", roleText: "text-emerald-300",borderHover: "hover:border-emerald-400/40" },
  pink:    { rgb: "236, 72, 153", roleText: "text-pink-300",   borderHover: "hover:border-pink-400/40" },
  amber:   { rgb: "245, 158, 11", roleText: "text-amber-300",  borderHover: "hover:border-amber-400/40" },
  indigo:  { rgb: "99, 102, 241", roleText: "text-indigo-300", borderHover: "hover:border-indigo-400/40" },
  rose:    { rgb: "244, 63, 94",  roleText: "text-rose-300",   borderHover: "hover:border-rose-400/40" },
}

export function TeamSection() {
  const [photosBySlug, setPhotosBySlug] = useState<Record<string, string | null>>({})

  useEffect(() => {
    let cancelled = false
    fetch("/api/team-photos")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Record<string, string | null> | null) => {
        if (!data || cancelled) return
        setPhotosBySlug(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="relative w-full max-w-7xl mx-auto">
      <DevLabel name="TeamSection" />

      <div className="text-center mb-12">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-foreground/45 sm:text-xs">
          Nuestro equipo
        </p>
        <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Quién te enseña
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-foreground/70 sm:text-lg">
          Practitioners activos en IA. Los mismos que automatizamos, desarrollamos y construimos
          cada día somos los que damos las clases.
        </p>
      </div>

      {/*
        Mobile: scroll horizontal con snap (cards ~78% del viewport, ~swipeable).
        Evita 8 rows verticales que matarían el flow del lead.
        sm+: vuelve a grid 2/4 cols con overflow visible.
      */}
      <div
        className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4"
        role="list"
        aria-label="Miembros del equipo"
      >
        {TEAM.map((m, i) => {
          const photoFromDb = photosBySlug[m.slug]
          // DB tiene precedencia; fallback al photo estático del array; null → inicial.
          const resolvedPhoto = photoFromDb ?? m.photo ?? undefined
          return (
            <MemberCard
              key={`${m.slug}-${i}`}
              member={{ ...m, photo: resolvedPhoto }}
              extraClass="min-w-[78%] shrink-0 snap-start sm:min-w-0 sm:shrink"
            />
          )
        })}
      </div>

      {/* Pista mobile: hay más cards a la derecha */}
      <p className="mt-3 text-center text-[10px] uppercase tracking-[0.25em] text-foreground/35 sm:hidden">
        Desliza para ver más →
      </p>
    </section>
  )
}

function MemberCard({ member, extraClass = "" }: { member: Member; extraClass?: string }) {
  const accent = ACCENT[member.accent]
  const initial = member.name.charAt(0).toUpperCase()

  return (
    <article
      className={`group relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-foreground/[0.025] transition-all duration-500 ease-out hover:-translate-y-2 sm:aspect-[4/5] ${accent.borderHover} ${extraClass}`}
    >
      {/* Halo radial detrás del personaje (zona de la cabeza) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(60% 55% at 50% 28%, rgba(${accent.rgb}, 0.42), rgba(${accent.rgb}, 0.1) 50%, transparent 80%)`,
        }}
      />

      {/* Glow extra al hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background: `radial-gradient(80% 70% at 50% 40%, rgba(${accent.rgb}, 0.22), transparent 70%)`,
        }}
      />

      {/* Person cutout — bottom anchored, contain para no recortar */}
      {member.photo ? (
        <Image
          src={member.photo}
          alt={member.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div aria-hidden className="absolute inset-0 flex items-center justify-center">
          <span className="select-none font-mono text-[9rem] font-black leading-none text-foreground/12 sm:text-[11rem] lg:text-[9rem]">
            {initial}
          </span>
        </div>
      )}

      {/* Fade oscuro inferior para legibilidad del overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-background via-background/80 to-transparent"
      />

      {/* Info overlay — sticky en el bottom, bio aparece al hover */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <p
          className={`mb-1 text-[10px] font-bold uppercase tracking-[0.22em] sm:text-[11px] ${accent.roleText}`}
        >
          {member.role}
        </p>
        <h3 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {member.name}
        </h3>
        {member.bio && (
          <p className="mt-3 max-h-0 overflow-hidden text-sm leading-relaxed text-foreground/75 opacity-0 transition-all duration-500 group-hover:max-h-40 group-hover:opacity-100">
            {member.bio}
          </p>
        )}
      </div>
    </article>
  )
}
