"use client";

import { useActionState } from "react";

import { setNewPassword, type NewPasswordState } from "./actions";
import { AuthError, AuthField, AuthSubmit } from "@/components/auth/auth-field";
import { ptBR } from "@/lib/i18n/pt-BR";

const initialState: NewPasswordState = {};

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(setNewPassword, initialState);
  const errorId = state.error ? "new-password-error" : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <AuthField
        name="password"
        label={ptBR.auth.newPassword}
        type="password"
        autoComplete="new-password"
        autoFocus
        hint={ptBR.auth.passwordHint}
        errorId={errorId}
      />
      <AuthField
        name="confirm"
        label={ptBR.auth.confirmPassword}
        type="password"
        autoComplete="new-password"
        errorId={errorId}
      />

      <AuthError id="new-password-error" message={state.error} />

      <AuthSubmit
        pending={pending}
        label={ptBR.auth.savePassword}
        pendingLabel={ptBR.auth.savingPassword}
      />
    </form>
  );
}
