"use server"

import { createAdminClient } from "@/lib/supabase/admin"

export async function submitContactForm(formData: FormData) {
  const name = formData.get("name")
  const email = formData.get("email")
  const company = formData.get("company")
  const message = formData.get("message")

  if (typeof name !== "string" || !name.trim()) throw new Error("Nombre requerido")
  if (typeof email !== "string" || !email.trim()) throw new Error("Email requerido")
  if (typeof message !== "string" || !message.trim()) throw new Error("Mensaje requerido")

  const supabase = createAdminClient()
  const { error } = await supabase.from("contact_requests").insert({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    company:
      typeof company === "string" && company.trim() ? company.trim() : null,
    message: message.trim(),
  })

  if (error) throw new Error(`No se pudo guardar el mensaje: ${error.message}`)
}
