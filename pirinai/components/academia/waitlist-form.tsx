"use client"

import { useActionState, useEffect } from "react"
import { Check, Loader2 } from "lucide-react"
import { joinWaitlist, type WaitlistState } from "@/app/academia-site/actions"

const INITIAL: WaitlistState = { ok: false, message: "" }

interface WaitlistFormProps {
  source: string
  ctaLabel?: string
  className?: string
  variant?: "primary" | "ghost"
  onSuccess?: () => void
}

export function WaitlistForm({
  source,
  ctaLabel = "Únete a la lista de espera",
  className,
  variant = "primary",
  onSuccess,
}: WaitlistFormProps) {
  const [state, formAction, pending] = useActionState(joinWaitlist, INITIAL)

  useEffect(() => {
    if (state.ok) onSuccess?.()
  }, [state.ok, onSuccess])

  if (state.ok) {
    return (
      <div
        className={`flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 p-4 text-center text-sm font-semibold text-primary ${className ?? ""}`}
        role="status"
        aria-live="polite"
      >
        <Check className="size-4 shrink-0" />
        <span>{state.message}</span>
      </div>
    )
  }

  const buttonClass =
    variant === "primary"
      ? "w-full py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-foreground font-semibold text-base hover:scale-[1.02] active:scale-[0.99] transition-transform disabled:opacity-50 disabled:hover:scale-100"
      : "w-full py-4 rounded-xl glass border border-border hover:border-primary/40 text-foreground font-semibold text-base hover:scale-[1.02] active:scale-[0.99] transition-all disabled:opacity-50 disabled:hover:scale-100"

  return (
    <form action={formAction} className={`space-y-3 ${className ?? ""}`} noValidate>
      <input type="hidden" name="source" value={source} />
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        inputMode="email"
        placeholder="tu@email.com"
        aria-label="Email"
        className="w-full px-4 py-3 rounded-xl border border-border bg-background/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30"
      />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? (
          <span className="inline-flex items-center justify-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            Apuntando…
          </span>
        ) : (
          ctaLabel
        )}
      </button>
      {state.message && !state.ok && (
        <p className="text-center text-sm text-red-400" role="alert">
          {state.message}
        </p>
      )}
    </form>
  )
}
