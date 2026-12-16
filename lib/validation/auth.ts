/**
 * Auth input schemas.
 *
 * Server-side validation. The form may mirror these for a faster message, but
 * the action re-validates: a browser check is a convenience, never a control.
 */
import { z } from "zod";

/**
 * Minimum length for a password chosen here.
 *
 * Above the auth service's own floor of six, which is the weakest it accepts
 * rather than a recommendation. Raising the floor in the project settings as
 * well makes the service enforce it; this check only answers sooner.
 */
export const PASSWORD_MIN_LENGTH = 8;

const email = z.string().trim().min(1, "required").email("invalid");

/** A password being set, as opposed to one being typed to sign in. */
const newPassword = z.string().min(1, "required").min(PASSWORD_MIN_LENGTH, "short");

export const signInSchema = z.object({
  email,
  // Length only. Composition rules belong to whoever set the password, and a
  // sign-in form is the wrong place to relitigate them.
  password: z.string().min(1, "required"),
  next: z.string().optional(),
});

export type SignInInput = z.infer<typeof signInSchema>;

/**
 * The password is typed twice because nothing else would catch a typo: the
 * field is masked, and an account whose password nobody knows can only be
 * recovered by e-mail.
 */
export const signUpSchema = z
  .object({ email, password: newPassword, confirm: z.string() })
  .refine((input) => input.password === input.confirm, {
    message: "mismatch",
    path: ["confirm"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;

export const passwordResetRequestSchema = z.object({ email });

export const newPasswordSchema = z
  .object({ password: newPassword, confirm: z.string() })
  .refine((input) => input.password === input.confirm, {
    message: "mismatch",
    path: ["confirm"],
  });

/**
 * Where to send someone after signing in.
 *
 * Only same-origin relative paths are honoured. An absolute URL here would make
 * the login form an open redirect: a crafted link could bounce the user to an
 * attacker's page carrying the trust of having just authenticated.
 */
export function safeRedirectPath(next: string | undefined | null, fallback = "/dashboard"): string {
  if (!next) return fallback;
  if (!next.startsWith("/")) return fallback;
  if (next.startsWith("//")) return fallback;
  if (next.includes("://")) return fallback;
  if (next.includes("\\")) return fallback;
  return next;
}
