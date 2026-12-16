import type { Metadata } from "next";

import Link from "next/link";

import { LoginForm } from "./login-form";
import { AuthNotice } from "@/components/auth/auth-field";
import { AuthPage } from "@/components/auth/auth-page";
import { noticeFor } from "@/lib/auth/messages";
import { ptBR } from "@/lib/i18n/pt-BR";

export const metadata: Metadata = { title: ptBR.auth.signIn };

export default async function LoginPage({
  searchParams,
}: {
  // Search params are async in this version of Next.
  searchParams: Promise<{ next?: string; notice?: string }>;
}) {
  const { next, notice } = await searchParams;
  const noticeText = noticeFor(notice);

  return (
    <AuthPage heading={ptBR.auth.subtitle}>
      {noticeText ? <AuthNotice>{noticeText}</AuthNotice> : null}

      <LoginForm next={next} />

      <nav className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
        <span>
          {ptBR.auth.noAccount}{" "}
          <Link
            href="/signup"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {ptBR.auth.createAccount}
          </Link>
        </span>
        <Link href="/forgot-password" className="underline-offset-4 hover:underline">
          {ptBR.auth.forgotPassword}
        </Link>
      </nav>
    </AuthPage>
  );
}
