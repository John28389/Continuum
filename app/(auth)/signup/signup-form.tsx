"use client";

import { useActionState } from "react";

import { signUp, type SignUpState } from "./actions";
import { AuthError, AuthField, AuthNotice, AuthSubmit } from "@/components/auth/auth-field";
import { ptBR } from "@/lib/i18n/pt-BR";

const initialState: SignUpState = {};

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, initialState);
  const errorId = state.error ? "signup-error" : undefined;

  if (state.awaitingConfirmation) {
    return <AuthNotice title={ptBR.auth.checkEmailTitle}>{ptBR.auth.checkEmailSignUp}</AuthNotice>;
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
      <AuthField
        name="password"
        label={ptBR.auth.password}
        type="password"
        autoComplete="new-password"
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

      <AuthError id="signup-error" message={state.error} />

      <AuthSubmit
        pending={pending}
        label={ptBR.auth.createAccount}
        pendingLabel={ptBR.auth.creatingAccount}
      />
    </form>
  );
}
