"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NeuralBackground } from "@/components/academia/neural-background";
import { getFriendlyAuthError } from "@/lib/auth-errors";
import { getAcademyMarketingHref } from "@/lib/academy-url";

function getAuthCallbackUrl() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const origin = siteUrl || window.location.origin;
  return `${origin}/auth/callback?next=/dashboard`;
}

export function SignUpClient() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorFields, setErrorFields] = useState<string[]>([]);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const academyHref = getAcademyMarketingHref();
  const router = useRouter();

  useEffect(() => {
    if (!error) return;
    const firstField = errorFields[0] ?? "email";
    if (firstField === "password") passwordRef.current?.focus();
    else if (firstField === "confirmPassword") confirmPasswordRef.current?.focus();
    else emailRef.current?.focus();
  }, [error, errorFields]);

  const hasFieldError = (field: string) => errorFields.includes(field);
  const errorInputClassName = (field: string) =>
    `bg-white/5 text-foreground placeholder:text-muted-foreground/50 focus:ring-white/20 ${hasFieldError(field) ? "border-red-500/70 focus:border-red-400 focus:ring-red-500/20" : "border-white/10 focus:border-white/30"}`;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      setErrorFields(["password", "confirmPassword"]);
      return;
    }

    setIsLoading(true);
    setError(null);
    setErrorFields([]);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: getAuthCallbackUrl() },
      });
      if (error) throw error;
      router.push("/auth/sign-up-success");
    } catch (error: unknown) {
      setError(getFriendlyAuthError(error));
      setErrorFields(["email"]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <NeuralBackground />
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-foreground/10 bg-background/45 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="mb-8 text-center">
              <Link href={academyHref} className="mb-6 inline-block">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-white" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
              </Link>
              <h1 className="mb-2 text-2xl font-bold text-foreground">Crear cuenta</h1>
              <p className="text-sm text-muted-foreground">Únete a nuestra comunidad</p>
            </div>

            <form onSubmit={handleSignUp} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground/80">Email</Label>
                <Input ref={emailRef} id="email" type="email" placeholder="tu@email.com" required value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={hasFieldError("email")} className={errorInputClassName("email")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground/80">Contraseña</Label>
                <Input ref={passwordRef} id="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={hasFieldError("password")} className={errorInputClassName("password")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-foreground/80">Confirmar contraseña</Label>
                <Input ref={confirmPasswordRef} id="confirmPassword" type="password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={hasFieldError("confirmPassword")} className={errorInputClassName("confirmPassword")} />
              </div>

              {error ? (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              ) : null}

              <Button type="submit" className="w-full bg-[#dc4646] text-white shadow-lg shadow-[#dc4646]/20 hover:bg-[#e55555]" disabled={isLoading}>
                {isLoading ? "Creando cuenta..." : "Crear cuenta"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                ¿Ya tienes cuenta? <Link href="/auth/login" className="text-white underline-offset-4 hover:underline">Inicia sesión</Link>
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-6 text-center">
              <Link href={academyHref} className="text-sm text-muted-foreground transition-colors hover:text-white">Volver a la academia</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}