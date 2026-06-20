"use client"

import { useEffect, useState } from "react"
import { CONSENT_CHANGE_EVENT } from "./constants"
import { readConsent } from "./storage"
import type { ConsentState } from "./types"

/**
 * Reactive hook que devuelve el ConsentState actual.
 * - En SSR: null.
 * - Post-hydration: leído de localStorage.
 * - Re-renderiza cuando se dispara CONSENT_CHANGE_EVENT.
 */
export function useConsent(): { state: ConsentState | null; hasDecided: boolean } {
  const [state, setState] = useState<ConsentState | null>(null)
  const [hasDecided, setHasDecided] = useState(false)

  useEffect(() => {
    const current = readConsent()
    setState(current)
    setHasDecided(current !== null)

    const onChange = () => {
      const next = readConsent()
      setState(next)
      setHasDecided(next !== null)
    }

    window.addEventListener(CONSENT_CHANGE_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange)
  }, [])

  return { state, hasDecided }
}
