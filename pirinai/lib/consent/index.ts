export { CONSENT_VERSION, CATEGORIES, CONSENT_CHANGE_EVENT } from "./constants"
export { hasConsent, readConsent, writeConsent } from "./storage"
export { useConsent } from "./hooks"
export type { ConsentCategory, ConsentDecision, ConsentState } from "./types"
