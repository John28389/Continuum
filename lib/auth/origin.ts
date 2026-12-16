import { headers } from "next/headers";

/**
 * The origin this request was made to, for links the auth service e-mails.
 *
 * Read from the request rather than configured, so the same build works on
 * localhost, on preview deployments and in production. It is not a trust
 * decision: the auth service only redirects to URLs on the project's own
 * allow-list (Authentication → URL Configuration), so a forged header yields a
 * refused link, not a redirect to somewhere else.
 */
export async function requestOrigin(): Promise<string> {
  const h = await headers();

  const origin = h.get("origin");
  if (origin && origin !== "null") return origin;

  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** The link target for an e-mailed auth link, landing on `next` once verified. */
export function confirmUrl(origin: string, next: string): string {
  return `${origin}/auth/confirm?next=${encodeURIComponent(next)}`;
}
