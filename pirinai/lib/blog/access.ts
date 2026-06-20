import "server-only"

import { isAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"
import type { BlogAccessLevel } from "./types"

/**
 * Determina si un usuario tiene acceso completo al contenido paywalled del blog.
 *
 * Acceso completo si:
 *  - Está en admin_users (bypass total — aplica a admins/staff de Pirinai).
 *  - Tiene una user_subscription activa con plan 'lifetime' o 'blog_monthly'.
 *
 * Acceso preview (default) en cualquier otro caso (anónimos, monthly de
 * academia, sin suscripción).
 *
 * Nota: el plan 'monthly' (academia mensual) NO da acceso al blog por ahora —
 * si quieres incluirlo, añade el plan al array PLANS_WITH_BLOG_ACCESS.
 */
const PLANS_WITH_BLOG_ACCESS = ["lifetime", "blog_monthly"] as const

export async function getBlogAccessLevel(
  userId: string | null,
): Promise<BlogAccessLevel> {
  if (!userId) return "preview"

  // Admin bypass: si está en admin_users, ve todo sin paywall.
  if (await isAdmin(userId)) return "full"

  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from("user_subscriptions")
      .select("plan, is_active, expires_at")
      .eq("user_id", userId)
      .eq("is_active", true)
      .maybeSingle()

    if (!data) return "preview"
    if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
      return "preview"
    }
    if ((PLANS_WITH_BLOG_ACCESS as readonly string[]).includes(data.plan)) {
      return "full"
    }
    return "preview"
  } catch {
    return "preview"
  }
}

/** Helper booleano para uso en condicionales simples. */
export async function userHasFullBlogAccess(
  userId: string | null,
): Promise<boolean> {
  return (await getBlogAccessLevel(userId)) === "full"
}
