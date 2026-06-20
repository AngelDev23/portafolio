import "server-only"

import { isAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * Devuelve cuántos créditos de generación de tools le quedan al usuario.
 *
 * Reglas:
 *  - Admin → Infinity (bypass total, sin contar créditos).
 *  - Si no hay user_subscriptions row → 0.
 *  - Si la suscripción no está activa → 0.
 *  - En otro caso → tool_credits_remaining.
 *
 * El reset mensual de créditos (lifetime → 500, monthly → 50) lo gestiona
 * un cron job o trigger en BD. Por ahora se setea manualmente al activar
 * suscripción.
 */
export async function getToolCreditsRemaining(userId: string | null): Promise<number> {
  if (!userId) return 0

  // Admin bypass
  if (await isAdmin(userId)) return Number.POSITIVE_INFINITY

  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("user_subscriptions")
      .select("plan, is_active, expires_at, tool_credits_remaining")
      .eq("user_id", userId)
      .eq("is_active", true)
      .maybeSingle()

    if (!data) return 0
    if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) return 0
    return data.tool_credits_remaining ?? 0
  } catch {
    return 0
  }
}

/** Booleano: ¿el usuario tiene acceso a tools en general? (suscripción activa O admin) */
export async function userHasToolsAccess(userId: string | null): Promise<boolean> {
  if (!userId) return false
  if (await isAdmin(userId)) return true
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("user_subscriptions")
      .select("is_active, expires_at")
      .eq("user_id", userId)
      .eq("is_active", true)
      .maybeSingle()
    if (!data) return false
    if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) return false
    return true
  } catch {
    return false
  }
}
