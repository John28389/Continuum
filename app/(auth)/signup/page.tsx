import type { Metadata } from "next";

import Link from "next/link";

import { SignUpForm } from "./signup-form";
import { AuthPage } from "@/components/auth/auth-page";
import { ptBR } from "@/lib/i18n/pt-BR";

export const metadata: Metadata = { title: ptBR.auth.signUpTitle };

export default function SignUpPage() {
  return (
    <AuthPage heading={ptBR.auth.signUpTitle}>
      <p className="-mt-4 text-sm text-muted-foreground">{ptBR.auth.signUpSubtitle}</p>

      <SignUpForm />

      <p className="text-sm text-muted-foreground">
        {ptBR.auth.haveAccount}{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {ptBR.auth.signIn}
        </Link>
      </p>
    </AuthPage>
  );
}
