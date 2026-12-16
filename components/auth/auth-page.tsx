import type { ReactNode } from "react";

import { ptBR } from "@/lib/i18n/pt-BR";

/** The frame shared by every signed-out page: product name, heading, content. */
export function AuthPage({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-8 px-6 py-16">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          {ptBR.auth.title}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
      </header>

      {children}
    </main>
  );
}
