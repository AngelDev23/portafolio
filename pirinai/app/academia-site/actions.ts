"use server"

import { z } from "zod"
import { createClient } from "@/lib/supabase/server"

const emailSchema = z.string().trim().toLowerCase().min(5).max(320).email()
const sourceSchema = z.string().trim().max(100).optional()

export type WaitlistState = {
  ok: boolean
  message: string
}

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  const parsedEmail = emailSchema.safeParse(formData.get("email"))
  if (!parsedEmail.success) {
    return { ok: false, message: "Introduce un email válido." }
  }

  const parsedSource = sourceSchema.safeParse(formData.get("source") ?? undefined)
  const source = parsedSource.success ? parsedSource.data ?? null : null

  const supabase = await createClient()
  const { error } = await supabase
    .from("waitlist_emails")
    .insert({ email: parsedEmail.data, source })

  if (error) {
    if (error.code === "23505") {
      return { ok: true, message: "Ya estabas en la lista. Te avisaremos." }
    }
    return { ok: false, message: "No hemos podido apuntarte. Intenta de nuevo en un momento." }
  }

  return { ok: true, message: "¡Estás dentro! Te avisaremos cuando abramos." }
}
