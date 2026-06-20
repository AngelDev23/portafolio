import { Suspense } from "react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { LoginClient } from "./login-client";

function LoginFallback() {
  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground text-sm">Cargando…</p>
    </div>
  );
}

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginClient />
    </Suspense>
  );
}
