import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getFriendlyAuthError } from "@/lib/auth-errors";

function safeRedirectPath(next: string | null): string {
  if (!next) return "/dashboard";
  if (!next.startsWith("/") || next.startsWith("//")) return "/dashboard";
  if (next.includes("..")) return "/dashboard";

  if (
    next.startsWith("/academy") ||
    next.startsWith("/dashboard") ||
    next.startsWith("/tools")
  ) {
    return next;
  }

  return "/dashboard";
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = safeRedirectPath(requestUrl.searchParams.get("next"));
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }

    return NextResponse.redirect(
      new URL(
        `/auth/login?error=${encodeURIComponent(getFriendlyAuthError(error))}`,
        origin,
      ),
    );
  }

  const errorDescription =
    requestUrl.searchParams.get("error_description") ||
    requestUrl.searchParams.get("error") ||
    "No se pudo confirmar la sesión. Intenta iniciar sesión otra vez.";

  return NextResponse.redirect(
    new URL(
      `/auth/login?error=${encodeURIComponent(getFriendlyAuthError(errorDescription))}`,
      origin,
    ),
  );
}