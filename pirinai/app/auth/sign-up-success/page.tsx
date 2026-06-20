import Link from "next/link";
import { redirect } from "next/navigation";

import { NeuralBackground } from "@/components/academia/neural-background";
import { getAcademyMarketingHref } from "@/lib/academy-url";
import { createClient } from "@/lib/supabase/server";

export default async function SignUpSuccessPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  const academyHref = getAcademyMarketingHref();

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <NeuralBackground />
      
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-foreground/10 bg-background/45 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-8 h-8 text-green-400"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            
            <h1 className="text-2xl font-bold text-foreground mb-3">
              Revisa tu email
            </h1>
            <p className="text-muted-foreground mb-6">
              Te hemos enviado un enlace de confirmacion a tu correo electronico. 
              Haz clic en el enlace para activar tu cuenta.
            </p>

            <div className="space-y-3">
              <Link
                href="/auth/login"
                className="block w-full py-3 px-4 rounded-lg bg-[#dc4646] hover:bg-[#e55555] text-white font-medium transition-colors"
              >
                Ir a iniciar sesion
              </Link>
              <Link
                href={academyHref}
                className="block text-sm text-muted-foreground hover:text-white transition-colors"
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
