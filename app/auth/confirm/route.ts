import { NextResponse, type NextRequest } from "next/server";

import type { EmailOtpType } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/validation/auth";

/**
 * Where e-mailed auth links land: sign-up confirmation and password recovery.
 *
 * Two shapes arrive here, depending on the project's e-mail templates:
 *
 *   - `?code=…` from the default templates. The auth service has already
 *     verified the link; the code is exchanged for a session, which needs the
 *     verifier cookie set when the link was requested, so it only works in the
 *     same browser.
 *   - `?token_hash=…&type=…` from templates that link here directly. Verified
 *     here, and works in any browser.
 *
 * Either way the visitor ends up signed in and sent on to `next`, or back at
 * the login page with a notice saying the link did not work.
 */
const OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "email",
  "recovery",
  "invite",
  "magiclink",
  "email_change",
];

function isOtpType(value: string | null): value is EmailOtpType {
  return value !== null && (OTP_TYPES as readonly string[]).includes(value);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const next = safeRedirectPath(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const supabase = await createClient();
  let verified = false;

  if (tokenHash && isOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    verified = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    verified = !error;
  }

  if (verified) {
    return NextResponse.redirect(new URL(next, request.url), { status: 303 });
  }

  const login = new URL("/login", request.url);
  login.searchParams.set("notice", "link-invalid");
  return NextResponse.redirect(login, { status: 303 });
}
