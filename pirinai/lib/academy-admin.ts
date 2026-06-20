import "server-only"

import { redirect } from "next/navigation"
import type { User } from "@supabase/supabase-js"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function requireAcademyAdmin(): Promise<User> {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login?next=/admin")
  }

  const adminSupabase = createAdminClient()
  const { data: adminUser, error: adminError } = await adminSupabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (adminError || !adminUser) {
    redirect("/dashboard")
  }

  return user
}

export async function requireAcademyTeacher(): Promise<User> {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login?next=/teacher")
  }

  const adminSupabase = createAdminClient()

  // Admins can also access the teacher panel
  const { data: adminRow } = await adminSupabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (adminRow) return user

  const { data: teacher, error: teacherError } = await adminSupabase
    .from("teachers")
    .select("user_id, is_active")
    .eq("user_id", user.id)
    .maybeSingle()

  if (teacherError || !teacher || !teacher.is_active) {
    redirect("/dashboard")
  }

  return user
}

/**
 * Booleano simple: ¿este user_id está en admin_users?
 * Pensado para bypass de gates (paywall del blog, créditos de tools, etc.)
 * sin tener que pedir todo el role.
 */
export async function isAdmin(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false
  try {
    const adminSupabase = createAdminClient()
    const { data } = await adminSupabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
    return Boolean(data)
  } catch {
    return false
  }
}

/** Returns the current user's staff role, or null if they're neither admin nor teacher. */
export async function getStaffRole(
  userId: string,
): Promise<"admin" | "teacher" | null> {
  const adminSupabase = createAdminClient()

  const [{ data: adminRow }, { data: teacherRow }] = await Promise.all([
    adminSupabase.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle(),
    adminSupabase.from("teachers").select("user_id, is_active").eq("user_id", userId).maybeSingle(),
  ])

  if (adminRow) return "admin"
  if (teacherRow?.is_active) return "teacher"
  return null
}
