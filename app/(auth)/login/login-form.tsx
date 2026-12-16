"use client";

import { useActionState } from "react";

import { signIn, type SignInState } from "./actions";
import { AuthError, AuthField, AuthSubmit } from "@/components/auth/auth-field";
import { ptBR } from "@/lib/i18n/pt-BR";

const initialState: SignInState = {};

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const errorId = state.error ? "signin-error" : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}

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
        autoComplete="current-password"
        errorId={errorId}
      />

      <AuthError id="signin-error" message={state.error} />

      <AuthSubmit pending={pending} label={ptBR.auth.signIn} pendingLabel={ptBR.auth.signingIn} />
    </form>
  );
}
