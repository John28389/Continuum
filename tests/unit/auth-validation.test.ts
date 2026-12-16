import { describe, expect, it } from "vitest";

import { authErrorMessage, noticeFor, validationMessage } from "@/lib/auth/messages";
import { confirmUrl } from "@/lib/auth/origin";
import { ptBR } from "@/lib/i18n/pt-BR";
import {
  PASSWORD_MIN_LENGTH,
  newPasswordSchema,
  passwordResetRequestSchema,
  safeRedirectPath,
  signUpSchema,
} from "@/lib/validation/auth";

const t = ptBR.auth;

function messageFor(result: { success: boolean; error?: Parameters<typeof validationMessage>[0] }) {
  expect(result.success).toBe(false);
  return validationMessage(result.error!);
}

describe("sign-up validation", () => {
  const valid = { email: "  ana@example.com ", password: "abcdefgh", confirm: "abcdefgh" };

  it("accepts a valid sign-up and trims the address", () => {
    const parsed = signUpSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.email).toBe("ana@example.com");
  });

  it("asks for the e-mail before anything else", () => {
    expect(messageFor(signUpSchema.safeParse({ ...valid, email: "" }))).toBe(t.emailRequired);
    expect(messageFor(signUpSchema.safeParse({ ...valid, email: "ana" }))).toBe(t.emailInvalid);
  });

  it("refuses a password shorter than the minimum", () => {
    const short = "a".repeat(PASSWORD_MIN_LENGTH - 1);
    expect(messageFor(signUpSchema.safeParse({ ...valid, password: short, confirm: short }))).toBe(
      t.passwordTooShort,
    );
  });

  it("refuses an empty password as missing, not as short", () => {
    expect(messageFor(signUpSchema.safeParse({ ...valid, password: "", confirm: "" }))).toBe(
      t.passwordRequired,
    );
  });

  it("refuses two passwords that differ", () => {
    expect(messageFor(signUpSchema.safeParse({ ...valid, confirm: "abcdefgX" }))).toBe(
      t.passwordMismatch,
    );
  });

  it("states the same minimum in the hint as the schema enforces", () => {
    expect(t.passwordHint).toContain(String(PASSWORD_MIN_LENGTH));
    expect(t.passwordTooShort).toContain(String(PASSWORD_MIN_LENGTH));
  });
});

describe("password recovery validation", () => {
  it("needs only a valid e-mail to request a link", () => {
    expect(passwordResetRequestSchema.safeParse({ email: "ana@example.com" }).success).toBe(true);
    expect(messageFor(passwordResetRequestSchema.safeParse({ email: "x" }))).toBe(t.emailInvalid);
  });

  it("applies the same rules to a new password as to a first one", () => {
    expect(newPasswordSchema.safeParse({ password: "abcdefgh", confirm: "abcdefgh" }).success).toBe(
      true,
    );
    expect(messageFor(newPasswordSchema.safeParse({ password: "abc", confirm: "abc" }))).toBe(
      t.passwordTooShort,
    );
    expect(
      messageFor(newPasswordSchema.safeParse({ password: "abcdefgh", confirm: "abcdefgi" })),
    ).toBe(t.passwordMismatch);
  });
});

describe("auth service refusals", () => {
  it("says plainly when registration is closed", () => {
    expect(authErrorMessage("signup_disabled")).toBe(t.signUpClosed);
  });

  it("explains an address the built-in mail sender cannot reach", () => {
    expect(authErrorMessage("email_address_not_authorized")).toBe(t.emailUndeliverable);
  });

  it("maps both rate limits to the same advice", () => {
    expect(authErrorMessage("over_request_rate_limit")).toBe(t.rateLimited);
    expect(authErrorMessage("over_email_send_rate_limit")).toBe(t.rateLimited);
  });

  it("never shows the service's own text for an unknown code", () => {
    expect(authErrorMessage("something_new")).toBe(ptBR.errors.unexpected);
    expect(authErrorMessage(undefined)).toBe(ptBR.errors.unexpected);
  });
});

describe("login notices", () => {
  it("shows a known notice", () => {
    expect(noticeFor("link-invalid")).toBe(t.notices["link-invalid"]);
  });

  it("ignores anything else a link might carry", () => {
    expect(noticeFor(undefined)).toBeUndefined();
    expect(noticeFor("<script>")).toBeUndefined();
    expect(noticeFor("toString")).toBeUndefined();
  });
});

describe("e-mailed link targets", () => {
  it("land on /auth/confirm with the next page encoded", () => {
    expect(confirmUrl("https://example.app", "/reset-password")).toBe(
      "https://example.app/auth/confirm?next=%2Freset-password",
    );
  });

  it("cannot be turned into an open redirect by the next page", () => {
    expect(safeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/\\evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/reset-password")).toBe("/reset-password");
  });
});
