import { requireAcademyAdmin } from "@/lib/academy-admin"
import { getPendingSeoSuggestions, getSeoAuditRuns } from "@/lib/academy-data"
import type { SeoAuditRun, SeoSuggestion } from "@/lib/academy-types"
import { approveSeoSuggestion, rejectSeoSuggestion } from "../actions"
import { elevatedCardClassName, sectionCardClassName } from "../_shared"
import { AdminShell } from "../_shell"

export const metadata = {
  title: "SEO Doctor | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

const SEVERITY_STYLE: Record<string, { bg: string; text: string; ring: string }> = {
  critical: { bg: "bg-red-500/15", text: "text-red-300", ring: "ring-red-400/30" },
  high: { bg: "bg-orange-500/15", text: "text-orange-300", ring: "ring-orange-400/30" },
  medium: { bg: "bg-amber-500/15", text: "text-amber-300", ring: "ring-amber-400/30" },
  low: { bg: "bg-sky-500/15", text: "text-sky-300", ring: "ring-sky-400/30" },
}

const CATEGORY_LABEL: Record<string, string> = {
  meta: "Meta",
  schema: "Schema",
  content: "Contenido",
  technical: "Técnico",
  broken_link: "Link roto",
  internal_link: "Link interno",
  image_alt: "Alt-text",
  accessibility: "A11y",
  performance: "Performance",
}

function SuggestionRow({
  suggestion,
  informational = false,
}: {
  suggestion: SeoSuggestion
  informational?: boolean
}) {
  const sev = SEVERITY_STYLE[suggestion.severity] ?? SEVERITY_STYLE.medium
  const catLabel = CATEGORY_LABEL[suggestion.category] ?? suggestion.category

  return (
    <article className="rounded-xl border border-white/10 bg-background/40 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`rounded-full px-2 py-0.5 font-semibold uppercase tracking-wider ring-1 ${sev.bg} ${sev.text} ${sev.ring}`}
        >
          {suggestion.severity}
        </span>
        <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-semibold text-foreground/75">
          {catLabel}
        </span>
        <span className="font-mono text-[10px] text-foreground/60">{suggestion.page_path}</span>
        {suggestion.field && (
          <span className="font-mono text-[10px] text-foreground/45">field: {suggestion.field}</span>
        )}
      </div>

      {suggestion.rationale && (
        <p className="mb-3 text-sm leading-snug text-foreground/75">{suggestion.rationale}</p>
      )}

      {(suggestion.current_value || suggestion.proposed_value) && (
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-red-300/70">Actual</p>
            <pre className="whitespace-pre-wrap break-words rounded-lg border border-white/5 bg-red-500/[0.04] p-2 font-mono text-[11px] text-foreground/70">
              {suggestion.current_value ?? "—"}
            </pre>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300/85">
              Propuesta
            </p>
            <pre className="whitespace-pre-wrap break-words rounded-lg border border-emerald-400/20 bg-emerald-500/[0.06] p-2 font-mono text-[11px] text-foreground/85">
              {suggestion.proposed_value ?? "—"}
            </pre>
          </div>
        </div>
      )}

      {!informational && (
        <div className="flex flex-wrap gap-2">
          <form action={approveSeoSuggestion}>
            <input type="hidden" name="suggestionId" value={suggestion.id} />
            <button className="cursor-pointer rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-400/25">
              ✓ Aprobar
            </button>
          </form>
          <form action={rejectSeoSuggestion} className="flex items-center gap-1.5">
            <input type="hidden" name="suggestionId" value={suggestion.id} />
            <input
              name="reason"
              placeholder="Razón opcional"
              className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-foreground placeholder:text-foreground/30 focus:border-white/25 focus:outline-none"
            />
            <button className="cursor-pointer rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300 hover:bg-red-400/20">
              ✕ Rechazar
            </button>
          </form>
        </div>
      )}
    </article>
  )
}

function SeoDoctorCard({ runs, suggestions }: { runs: SeoAuditRun[]; suggestions: SeoSuggestion[] }) {
  const latestRun = runs[0] ?? null
  const pendingSuggestions = suggestions.filter((s) => s.status === "pending")
  const informationalSuggestions = suggestions.filter((s) => s.status === "informational")

  return (
    <div className={`${elevatedCardClassName} p-5 space-y-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">SEO Doctor</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Propuestas del agente. Las de tipo <strong>meta</strong> y <strong>schema</strong> se
            auto-aplican a <code className="text-foreground/80">seo_overrides</code> al aprobarlas;
            las demás quedan como anotación.
          </p>
        </div>
        {latestRun ? (
          <div className="text-right text-xs text-muted-foreground">
            <p>
              Último run:{" "}
              <span className={latestRun.status === "done" ? "text-emerald-300" : "text-amber-300"}>
                {latestRun.status}
              </span>
            </p>
            <p>{new Date(latestRun.started_at).toLocaleString("es-ES")}</p>
            <p>
              {latestRun.pages_scanned} págs · {latestRun.issues_found} issues
            </p>
          </div>
        ) : (
          <p className="text-xs italic text-muted-foreground/70">Sin runs todavía.</p>
        )}
      </div>

      <section>
        <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-foreground/70">
          <span className="size-1.5 animate-pulse rounded-full bg-amber-400" />
          Pendientes ({pendingSuggestions.length})
        </h4>
        {pendingSuggestions.length === 0 ? (
          <p className="text-xs italic text-muted-foreground/60">Sin propuestas para revisar.</p>
        ) : (
          <div className="space-y-3">
            {pendingSuggestions.map((s) => (
              <SuggestionRow key={s.id} suggestion={s} />
            ))}
          </div>
        )}
      </section>

      {informationalSuggestions.length > 0 && (
        <section>
          <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-foreground/55">
            <span className="size-1.5 rounded-full bg-sky-400/60" />
            Informacional ({informationalSuggestions.length})
          </h4>
          <div className="space-y-2">
            {informationalSuggestions.slice(0, 10).map((s) => (
              <SuggestionRow key={s.id} suggestion={s} informational />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default async function AdminSeoPage() {
  const adminUser = await requireAcademyAdmin()
  const [seoRuns, seoSuggestions] = await Promise.all([
    getSeoAuditRuns(10),
    getPendingSeoSuggestions(100),
  ])

  return (
    <AdminShell
      adminEmail={adminUser.email ?? null}
      title="🩺 SEO Doctor"
      subtitle="Propuestas del agente OpenClaw que audita la web. Aprobar las de tipo meta o schema aplica el cambio al instante a seo_overrides sin redeploy."
      backHref="/admin"
    >
      <section className={`${sectionCardClassName} p-4 sm:p-6`}>
        <SeoDoctorCard runs={seoRuns} suggestions={seoSuggestions} />
      </section>
    </AdminShell>
  )
}
