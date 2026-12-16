"use server";

import { redirect } from "next/navigation";

import { ptBR } from "@/lib/i18n/pt-BR";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath, signInSchema } from "@/lib/validation/auth";

export interface SignInState {
  readonly error?: string;
  /** The address as typed, so the form can keep it after a refusal. */
  readonly email?: string;
}

/**
 * Sign in with email and password.
 *
 * Password rather than a magic link because this is a daily-use tool, and a
 * mail round-trip on every sign-in is exactly the kind of friction the product
 * exists to remove.
 *
 * Registration lives in its own page (`/signup`). Whether it is open is decided
 * by the Supabase project's settings, not by this code.
 */
export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path[0];

    if (field === "email") {
      return {
        error: issue?.message === "required" ? ptBR.auth.emailRequired : ptBR.auth.emailInvalid,
        email,
      };
    }
    return { error: ptBR.auth.passwordRequired, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    // The one exception to the single message below. The auth service only
    // says "not confirmed" after the password has matched, so it reveals
    // nothing to someone who does not already hold the account.
    if (error.code === "email_not_confirmed") {
      return { error: ptBR.auth.emailNotConfirmed, email };
    }

    // One message for every other failure. Distinguishing "no such account" from
    // "wrong password" would let anyone enumerate which addresses are
    // registered.
    return { error: ptBR.auth.invalidCredentials, email };
  }

  redirect(safeRedirectPath(parsed.data.next));
}
