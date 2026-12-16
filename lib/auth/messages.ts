/**
 * What the person reads when an auth step fails.
 *
 * The auth service answers in English and in its own vocabulary. Its stable
 * error codes are mapped here; anything unrecognised becomes the product's
 * ordinary "nothing was changed" message rather than leaking the raw text.
 */
import type { z } from "zod";

import { ptBR } from "@/lib/i18n/pt-BR";

const t = ptBR.auth;

/** The first validation problem, worded for the person. */
export function validationMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  const field = issue?.path[0];
  const code = issue?.message;

  if (field === "email") return code === "required" ? t.emailRequired : t.emailInvalid;
  if (field === "confirm") return t.passwordMismatch;
  if (code === "short") return t.passwordTooShort;
  return t.passwordRequired;
}

/** A refusal from the auth service, by its error code. */
export function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case "signup_disabled":
    case "email_provider_disabled":
      return t.signUpClosed;
    case "user_already_exists":
    case "email_exists":
      return t.accountExists;
    case "weak_password":
      return t.weakPassword;
    case "same_password":
      return t.samePassword;
    case "email_address_invalid":
      return t.emailInvalid;
    case "email_not_confirmed":
      return t.emailNotConfirmed;
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return t.rateLimited;
    // The project's built-in mail sender only reaches its own team. Until a
    // mail provider is configured, every other address lands here.
    case "email_address_not_authorized":
      return t.emailUndeliverable;
    default:
      return ptBR.errors.unexpected;
  }
}

export type NoticeKey = keyof typeof ptBR.auth.notices;

/**
 * The notice for a key taken from the URL, or nothing.
 *
 * Only fixed keys are accepted, so a crafted link cannot put arbitrary text on
 * the sign-in page.
 */
export function noticeFor(key: string | undefined): string | undefined {
  if (!key || !Object.hasOwn(t.notices, key)) return undefined;
  return t.notices[key as NoticeKey];
}
