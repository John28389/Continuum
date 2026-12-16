import type { Metadata } from "next";

import { ResetPasswordForm } from "./reset-password-form";
import { AuthPage } from "@/components/auth/auth-page";
import { ptBR } from "@/lib/i18n/pt-BR";

export const metadata: Metadata = { title: ptBR.auth.newPasswordTitle };

/** Requires a session: the proxy keeps this page out of the public list. */
export default function ResetPasswordPage() {
  return (
    <AuthPage heading={ptBR.auth.newPasswordTitle}>
      <p className="-mt-4 text-sm text-muted-foreground">{ptBR.auth.newPasswordSubtitle}</p>

      <ResetPasswordForm />
    </AuthPage>
  );
}
