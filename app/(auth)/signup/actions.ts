"use server";

import { redirect } from "next/navigation";

import { authErrorMessage, validationMessage } from "@/lib/auth/messages";
import { confirmUrl, requestOrigin } from "@/lib/auth/origin";
import { createClient } from "@/lib/supabase/server";
import { signUpSchema } from "@/lib/validation/auth";

export interface SignUpState {
  readonly error?: string;
  /** The address as typed, so the form can keep it after a refusal. */
  readonly email?: string;
  /** The account exists and is waiting for its e-mail to be confirmed. */
  readonly awaitingConfirmation?: boolean;
}

/**
 * Create an account with e-mail and password.
 *
 * Whether registration is open, and whether the address must be confirmed
 * first, are settings of the Supabase project, so this one action covers every
 * combination:
 *
 *   - registration closed: the service refuses and the form says so;
 *   - confirmation off: the service returns a session and the new user goes
 *     straight to the dashboard, where the layout creates their profile;
 *   - confirmation on: no session yet, so the form asks them to open the link,
 *     which lands on /auth/confirm.
 *
 * With confirmation on, signing up again with a registered address does not
 * fail: the service answers as if it had worked, so the form cannot be used to
 * find out who has an account.
 */
export async function signUp(_previous: SignUpState, formData: FormData): Promise<SignUpState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });

  const email = String(formData.get("email") ?? "");

  if (!parsed.success) {
    return { error: validationMessage(parsed.error), email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: confirmUrl(await requestOrigin(), "/dashboard") },
  });

  if (error) {
    return { error: authErrorMessage(error.code), email };
  }

  if (data.session) {
    redirect("/dashboard");
  }

  return { awaitingConfirmation: true };
}
