"use client"

import { useEffect } from "react"
import { X } from "lucide-react"
import { WaitlistForm } from "./waitlist-form"

type Plan = "lifetime" | "monthly"

interface DepositModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
  plan?: Plan
  source?: string
}

export function DepositModal({ isOpen, onClose, onSuccess, plan = "lifetime", source }: DepositModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const isLifetime = plan === "lifetime"
  const planLabel = isLifetime ? "Acceso de por vida" : "Suscripción mensual"
  const formSource = source ?? `modal-${plan}`

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="waitlist-modal-title"
    >
      <div
        className="relative w-full max-w-md p-8 rounded-2xl glass-strong border border-primary/20 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-foreground/10 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-6 h-6" />
        </button>

        <h3 id="waitlist-modal-title" className="text-2xl font-bold mb-2">
          Lista de espera abierta
        </h3>
        <p className="text-muted-foreground mb-6">
          Plan que te interesa: <strong className="text-foreground">{planLabel}</strong>.
          Déjanos tu email y te avisamos cuando abramos la próxima cohorte.
        </p>

        <WaitlistForm source={formSource} onSuccess={onSuccess} />

        <p className="mt-6 text-xs text-muted-foreground text-center">
          Sin spam. Solo te escribimos cuando haya plaza.
        </p>
      </div>
    </div>
  )
}
