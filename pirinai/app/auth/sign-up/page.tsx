import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { SignUpClient } from "./sign-up-client";

export default async function SignUpPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return <SignUpClient />;
}