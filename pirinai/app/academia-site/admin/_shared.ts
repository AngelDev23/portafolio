/**
 * Server-safe shared utilities y style constants para /admin/*.
 *
 * NO meter aquí client components ni hooks. Para JSX/UI que necesita
 * usePathname o estado del browser, usa _shell.tsx (que es "use client").
 */

export const panelCardClassName =
  "rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-transparent shadow-[0_25px_60px_-30px_rgba(0,0,0,0.6)] backdrop-blur-xl"

export const sectionCardClassName =
  "rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl shadow-[0_25px_60px_-30px_rgba(0,0,0,0.4)]"

export const elevatedCardClassName =
  "rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent shadow-[0_15px_40px_-20px_rgba(0,0,0,0.5)]"

export const primaryButtonClassName =
  "cursor-pointer rounded-full border border-sky-400/40 bg-sky-400/15 px-5 py-2 text-sm font-semibold text-sky-200 backdrop-blur-sm transition-all hover:bg-sky-400/25 hover:border-sky-400/60"

export function inputClassName(extra = "") {
  return `rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 backdrop-blur-sm transition-colors focus:border-sky-400/40 focus:outline-none focus:ring-2 focus:ring-sky-400/20 ${extra}`
}

export function textareaClassName(extra = "") {
  return `${inputClassName(extra)} resize-y`
}

export function checkboxClassName(extra = "") {
  return `size-4 cursor-pointer rounded border-white/20 bg-white/10 accent-sky-400 ${extra}`
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—"
  try {
    return new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
  } catch {
    return "—"
  }
}

export function toDatetimeLocal(value: string | null | undefined) {
  if (!value) return ""
  return new Date(value).toISOString().slice(0, 16)
}

export function isSubscriptionCurrent(
  subscription: { is_active?: boolean; expires_at?: string | null } | null | undefined,
) {
  if (!subscription?.is_active) return false
  if (!subscription.expires_at) return true
  return new Date(subscription.expires_at).getTime() > Date.now()
}
