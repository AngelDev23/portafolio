import { Film } from "lucide-react"
import {
  getAllMarketingPageConfigs,
  getSectorMediaConfigs,
  getTeamMemberPhotos,
  getUseCaseConfigs,
} from "@/lib/academy-data"
import { requireAcademyAdmin } from "@/lib/academy-admin"
import type {
  MarketingPageConfig,
  SectorMediaConfig,
  TeamMemberPhoto,
  UseCaseConfig,
} from "@/lib/academy-types"
import { MarketingVideoSlot } from "../marketing-video-slot"
import { SectorMediaSlot } from "../sector-media-slot"
import { TeamPhotoSlot } from "../team-photo-slot"
import { UseCaseGridManager } from "../use-case-grid-manager"
import { elevatedCardClassName, sectionCardClassName } from "../_shared"
import { AdminShell } from "../_shell"

export const metadata = {
  title: "Marketing | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

/* ─── Section components (copiados desde page.tsx; ver _shared.tsx para
       utilities. Si cambias los aquí, alinea también con el monolito hasta
       que el split termine) ──────────────────────────────────────────────── */

const USE_CASE_FALLBACK_TITLES: Record<string, string> = {
  "real-estate": "Videos Inmobiliaria",
  architecture: "Reels Arquitectura",
  "product-model": "Producto en Modelo IA",
  ugc: "Anuncios UGC",
  avatar: "Avatar de Marca",
  influencer: "Influencer IA",
  invoices: "Automatizar Facturas",
  "virtual-employee": "Empleado Virtual",
  dashboard: "Dashboard Interno",
  app: "App con IA",
  website: "Web de Negocio",
  system: "Sistema IA Negocio",
}

function UseCaseGridCard({ configs }: { configs: UseCaseConfig[] }) {
  const items = configs.map((c) => ({
    id: c.id,
    title: c.title ?? USE_CASE_FALLBACK_TITLES[c.id] ?? c.id,
    video_url: c.video_url ?? null,
  }))
  return (
    <div className={`${elevatedCardClassName} p-5 space-y-4`}>
      <div>
        <h3 className="text-lg font-bold">Cuadrícula de casos de uso</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Reordena las tarjetas, edita su título y sube el vídeo de fondo de cada una.
        </p>
      </div>
      <UseCaseGridManager configs={items} />
    </div>
  )
}

const SECTOR_META: Record<
  "inmobiliarias" | "pymes" | "marketing",
  { label: string; accent: string }
> = {
  inmobiliarias: { label: "Inmobiliarias", accent: "text-violet-300" },
  pymes: { label: "PYMEs", accent: "text-emerald-300" },
  marketing: { label: "Marketing & agencias", accent: "text-pink-300" },
}

function SectorMediaCard({ configs }: { configs: SectorMediaConfig[] }) {
  const bySector: Record<string, (string | null)[]> = {
    inmobiliarias: [null, null, null],
    pymes: [null, null, null],
    marketing: [null, null, null],
  }
  for (const c of configs) {
    if (bySector[c.sector]) {
      bySector[c.sector][c.slot_index - 1] = c.media_url ?? null
    }
  }
  return (
    <div className={`${elevatedCardClassName} p-5 space-y-5`}>
      <div>
        <h3 className="text-lg font-bold">SectorBridge · 1 media por sector</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Horizontal 16:9. Acepta imagen (jpg / webp / png) o vídeo (mp4 / webm). Para vídeos,
          mantén <strong>5-10 MB máx</strong> (~720p, 5-15s sin audio, autoplay-loop).
          Se sube a Vercel Blob y se sirve desde la landing automáticamente.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {(Object.keys(SECTOR_META) as (keyof typeof SECTOR_META)[]).map((sectorKey) => {
          const meta = SECTOR_META[sectorKey]
          return (
            <div key={sectorKey}>
              <h4 className={`mb-2.5 text-sm font-semibold ${meta.accent}`}>{meta.label}</h4>
              <SectorMediaSlot
                sector={sectorKey}
                slotIndex={1}
                currentUrl={bySector[sectorKey][0] ?? null}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

type TeamMember = { slug: string; name: string; role: string }
const TEAM_MEMBERS: TeamMember[] = [
  { slug: "victor-founder", name: "Víctor", role: "Founder · Automatizador" },
  { slug: "angel", name: "Ángel", role: "Lead Developer" },
  { slug: "jorge", name: "Jorge", role: "Lead Animator" },
  { slug: "christofer", name: "Christofer", role: "Senior Animator" },
  { slug: "victor-eng", name: "Víctor", role: "AI Engineer" },
  { slug: "albert", name: "Albert", role: "AI Engineer" },
  { slug: "oscar", name: "Óscar", role: "AI Engineer · Autofundador" },
  { slug: "jesus", name: "Jesús", role: "SEO & GEO Expert" },
]

function TeamPhotosCard({ photos }: { photos: TeamMemberPhoto[] }) {
  const bySlug = Object.fromEntries(photos.map((p) => [p.slug, p.photo_url ?? null]))
  return (
    <div className={`${elevatedCardClassName} p-5 space-y-4`}>
      <div>
        <h3 className="text-lg font-bold">8 miembros</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Una foto por miembro. La figura se ancla al pie del card sobre un halo radial del
          color de accent. Si sin foto, se renderiza la inicial gigante como watermark.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TEAM_MEMBERS.map((m) => (
          <TeamPhotoSlot
            key={m.slug}
            slug={m.slug}
            displayName={m.name}
            role={m.role}
            currentUrl={bySlug[m.slug] ?? null}
          />
        ))}
      </div>
    </div>
  )
}

const PAGE_META: Record<
  string,
  {
    label: string
    specs?: { type: "spec_realestate" | "spec_ecommerce" | "spec_avatars"; label: string }[]
  }
> = {
  ads: {
    label: "Crea Ads con IA",
    specs: [
      { type: "spec_realestate", label: "Inmobiliaria y desarrollo" },
      { type: "spec_ecommerce", label: "Producto, ecommerce y marcas" },
      { type: "spec_avatars", label: "Avatares e influencers IA" },
    ],
  },
  apps: { label: "Crea Apps, Webs y Tools con IA" },
  automatizaciones: { label: "Crea Automatizaciones con IA" },
}

function MarketingPageCard({ config }: { config: MarketingPageConfig }) {
  const meta = PAGE_META[config.slug]
  if (!meta) return null
  return (
    <div className={`${elevatedCardClassName} p-5 space-y-4`}>
      <h3 className="text-lg font-bold">{meta.label}</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(["short_1", "short_2", "short_3"] as const).map((type, idx) => {
          const urlKey = `preview_short_${idx + 1}_url` as keyof typeof config
          return (
            <MarketingVideoSlot
              key={type}
              slug={config.slug}
              type={type}
              label={`Short ${idx + 1} (9:16)`}
              currentUrl={(config[urlKey] as string | null) ?? null}
            />
          )
        })}
        <MarketingVideoSlot
          slug={config.slug}
          type="intro"
          label="Intro (16:9)"
          currentUrl={config.intro_video_url}
        />
      </div>
      {meta.specs && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Vídeos por especialización
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {meta.specs.map(({ type, label }) => (
              <MarketingVideoSlot
                key={type}
                slug={config.slug}
                type={type}
                label={label}
                currentUrl={config.spec_videos?.[type.replace("spec_", "")] ?? null}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Page ─────────────────────────────────────────────────────────────── */

export default async function AdminMarketingPage() {
  const adminUser = await requireAcademyAdmin()
  const [useCaseConfigs, sectorMediaConfigs, teamPhotos, marketingConfigs] = await Promise.all([
    getUseCaseConfigs(),
    getSectorMediaConfigs(),
    getTeamMemberPhotos(),
    getAllMarketingPageConfigs(),
  ])

  return (
    <AdminShell
      adminEmail={adminUser.email ?? null}
      title="Marketing"
      subtitle="Vídeos e imágenes de la web: cuadrícula casos de uso, sector bridge, fotos del equipo y vídeos de las landings de cursos."
      backHref="/admin"
    >
      <section className={`${sectionCardClassName} p-4 sm:p-6`}>
        <div className="mb-6 flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">Marketing</p>
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Film className="size-5 text-accent/80" />
            Vídeos de la cuadrícula de la academia
          </h2>
          <p className="text-sm text-muted-foreground">
            Vídeo de fondo para cada tarjeta de la cuadrícula de casos de uso en la landing.
          </p>
        </div>
        <UseCaseGridCard configs={useCaseConfigs} />
      </section>

      <section className={`${sectionCardClassName} p-4 sm:p-6`}>
        <div className="mb-6 flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-rose-400">Marketing</p>
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Film className="size-5 text-rose-300" />
            Sectores · Media slots
          </h2>
          <p className="text-sm text-muted-foreground">
            1 imagen 16:9 por sector — Inmobiliarias, PYMEs, Marketing — bajo cada card en
            SectorBridge.
          </p>
        </div>
        <SectorMediaCard configs={sectorMediaConfigs} />
      </section>

      <section className={`${sectionCardClassName} p-4 sm:p-6`}>
        <div className="mb-6 flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-400">Equipo</p>
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Film className="size-5 text-violet-300" />
            Fotos del equipo (TeamSection)
          </h2>
          <p className="text-sm text-muted-foreground">
            1 foto por miembro — vertical 3:4 (ej. 800×1067). Idealmente PNG sin fondo.
          </p>
        </div>
        <TeamPhotosCard photos={teamPhotos} />
      </section>

      <section className={`${sectionCardClassName} p-4 sm:p-6`}>
        <div className="mb-6 flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">
            Marketing
          </p>
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Film className="size-5 text-emerald-300" />
            Vídeos de las páginas de preview
          </h2>
          <p className="text-sm text-muted-foreground">
            Vídeos de las 3 landing pages estáticas de cursos.
          </p>
        </div>
        <div className="space-y-4">
          {marketingConfigs.map((config) => (
            <MarketingPageCard key={config.slug} config={config} />
          ))}
          {marketingConfigs.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
              Aplica la migración SQL para ver esta sección.
            </div>
          )}
        </div>
      </section>
    </AdminShell>
  )
}
