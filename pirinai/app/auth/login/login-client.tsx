"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NeuralBackground } from "@/components/academia/neural-background";
import { getFriendlyAuthError } from "@/lib/auth-errors";
import { getAcademyMarketingHref } from "@/lib/academy-url";

function safePostLoginPath(next: string | null): string {
  if (!next) return "/dashboard";
  if (!next.startsWith("/") || next.startsWith("//")) return "/dashboard";
  if (next.includes("..")) return "/dashboard";
  if (
    next.startsWith("/academy") ||
    next.startsWith("/dashboard") ||
    next.startsWith("/admin") ||
    next.startsWith("/tools")
  ) {
    return next;
  }
  return "/dashboard";
}

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(() => {
    const authError = searchParams.get("error_description") || searchParams.get("error");
    return authError ? getFriendlyAuthError(authError) : null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const academyHref = getAcademyMarketingHref();

  useEffect(() => {
    if (error) emailRef.current?.focus();
  }, [error]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      router.replace(safePostLoginPath(searchParams.get("next")));
      router.refresh();
    } catch (error: unknown) {
      setError(getFriendlyAuthError(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <NeuralBackground />

      <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-foreground/10 bg-background/45 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="text-center mb-8">
              <Link href="/" className="inline-block mb-6">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mx-auto">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-6 h-6 text-white"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
              </Link>
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Bienvenido de nuevo
              </h1>
              <p className="text-muted-foreground text-sm">
                Accede a tu zona privada
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground/80">
                  Email
                </Label>
                <Input
                  ref={emailRef}
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(error)}
                  className={`bg-white/5 text-foreground placeholder:text-muted-foreground/50 focus:ring-white/20 ${error ? "border-red-500/70 focus:border-red-400 focus:ring-red-500/20" : "border-white/10 focus:border-white/30"}`}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground/80">
                  Contrasena
                </Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(error)}
                  className={`bg-white/5 text-foreground placeholder:text-muted-foreground/50 focus:ring-white/20 ${error ? "border-red-500/70 focus:border-red-400 focus:ring-red-500/20" : "border-white/10 focus:border-white/30"}`}
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-[#dc4646] hover:bg-[#e55555] text-white shadow-lg shadow-[#dc4646]/20"
                disabled={isLoading}
              >
                {isLoading ? "Iniciando sesion..." : "Iniciar sesion"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                ¿No tienes cuenta?{" "}
                <Link
                  href="/auth/sign-up"
                  className="text-white hover:underline underline-offset-4"
                >
                  Registrate
                </Link>
              </p>
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 text-center">
              <Link
                href={academyHref}
                className="text-sm text-muted-foreground hover:text-white transition-colors"
              >
                Volver a la academia
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
