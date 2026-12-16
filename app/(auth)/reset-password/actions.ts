"use server";

import { redirect } from "next/navigation";

import { authErrorMessage, validationMessage } from "@/lib/auth/messages";
import { createClient } from "@/lib/supabase/server";
import { newPasswordSchema } from "@/lib/validation/auth";

export interface NewPasswordState {
  readonly error?: string;
}

/**
 * Set a new password for the signed-in user.
 *
 * Reached from a recovery link, which signs the person in first, or from
 * Settings. The page is not public: the proxy sends a visitor without a
 * session to the login page, so there is always a user to update.
 */
export async function setNewPassword(
  _previous: NewPasswordState,
  formData: FormData,
): Promise<NewPasswordState> {
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });

  if (!parsed.success) {
    return { error: validationMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { error: authErrorMessage(error.code) };
  }

  redirect("/dashboard");
}
