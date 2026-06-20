import type { ConsentDecision, ConsentState } from "./types"
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_COOKIE_MAX_AGE,
  CONSENT_COOKIE_NAME,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
} from "./constants"

/**
 * Lee el ConsentState actual desde localStorage. Devuelve null si:
 *  - SSR (no window)
 *  - no hay decisión todavía
 *  - el JSON es inválido
 *  - la versión guardada es distinta a CONSENT_VERSION (consent invalidado).
 */
export function readConsent(): ConsentState | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ConsentState
    if (parsed?.version !== CONSENT_VERSION) return null
    return parsed
  } catch {
    return null
  }
}

/** Guarda el ConsentState. Persiste en localStorage + cookie espejo. */
export function writeConsent(decision: ConsentDecision): ConsentState {
  const state: ConsentState = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: decision.analytics,
    marketing: decision.marketing,
    decidedAt: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // private mode / quota → seguimos, el cookie alcanza
  }
  // Cookie espejo (legible server-side desde middleware o RSC)
  const payload = encodeURIComponent(JSON.stringify(state))
  document.cookie = `${CONSENT_COOKIE_NAME}=${payload}; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE}; SameSite=Lax`

  // Dispatch event para que componentes gated re-evalúen
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: state }))
  return state
}

/** Helper: ¿el usuario ha consentido la categoría? Síncrono, post-hydration. */
export function hasConsent(category: "analytics" | "marketing"): boolean {
  const c = readConsent()
  if (!c) return false
  return c[category] === true
}
