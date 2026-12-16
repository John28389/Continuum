"use client";

import { useActionState } from "react";

import { requestPasswordReset, type ResetRequestState } from "./actions";
import { AuthError, AuthField, AuthNotice, AuthSubmit } from "@/components/auth/auth-field";
import { ptBR } from "@/lib/i18n/pt-BR";

const initialState: ResetRequestState = {};

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialState);
  const errorId = state.error ? "reset-error" : undefined;

  if (state.sent) {
    return <AuthNotice title={ptBR.auth.checkEmailTitle}>{ptBR.auth.resetSent}</AuthNotice>;
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <AuthField
        name="email"
        label={ptBR.auth.email}
        type="email"
        autoComplete="email"
        autoFocus
        defaultValue={state.email}
        errorId={errorId}
      />

      <AuthError id="reset-error" message={state.error} />

      <AuthSubmit
        pending={pending}
        label={ptBR.auth.sendResetLink}
        pendingLabel={ptBR.auth.sendingResetLink}
      />
    </form>
  );
}
