"use server";

import { authErrorMessage, validationMessage } from "@/lib/auth/messages";
import { confirmUrl, requestOrigin } from "@/lib/auth/origin";
import { createClient } from "@/lib/supabase/server";
import { passwordResetRequestSchema } from "@/lib/validation/auth";

export interface ResetRequestState {
  readonly error?: string;
  /** The address as typed, so the form can keep it after a refusal. */
  readonly email?: string;
  readonly sent?: boolean;
}

/** Codes worth telling the person about: they can act on them by waiting. */
const REPORTED = new Set(["over_request_rate_limit", "over_email_send_rate_limit"]);

/**
 * E-mail a link that signs the person in and lands on /reset-password.
 *
 * Reports "sent" whether or not the address has an account, and swallows the
 * failures that would hint at the difference. Only a rate limit is reported,
 * since it says nothing about any particular address.
 */
export async function requestPasswordReset(
  _previous: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  const parsed = passwordResetRequestSchema.safeParse({ email: formData.get("email") });

  const email = String(formData.get("email") ?? "");

  if (!parsed.success) {
    return { error: validationMessage(parsed.error), email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: confirmUrl(await requestOrigin(), "/reset-password"),
  });

  if (error && REPORTED.has(error.code ?? "")) {
    return { error: authErrorMessage(error.code), email };
  }

  return { sent: true };
}
