import type { Metadata } from "next";

import Link from "next/link";

import { ForgotPasswordForm } from "./forgot-password-form";
import { AuthPage } from "@/components/auth/auth-page";
import { ptBR } from "@/lib/i18n/pt-BR";

export const metadata: Metadata = { title: ptBR.auth.resetTitle };

export default function ForgotPasswordPage() {
  return (
    <AuthPage heading={ptBR.auth.resetTitle}>
      <p className="-mt-4 text-sm text-muted-foreground">{ptBR.auth.resetSubtitle}</p>

      <ForgotPasswordForm />

      <Link
        href="/login"
        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        {ptBR.auth.backToSignIn}
      </Link>
    </AuthPage>
  );
}
