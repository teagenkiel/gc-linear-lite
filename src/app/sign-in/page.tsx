import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SignInPicker } from "@/components/forms/SignInPicker";
import { SpectralMark } from "@/components/primitives/SpectralMark";
import { listSignInUsers } from "@/server/services/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in — Spectral",
};

export default async function SignInPage(): Promise<ReactNode> {
  const users = await listSignInUsers();

  return (
    <main className="bg-canvas px-lg py-2xl flex min-h-screen items-center justify-center">
      <section className="space-y-lg border-border bg-surface p-xl shadow-card w-full max-w-sm rounded-lg border">
        <header className="space-y-sm">
          <div className="gap-sm flex items-center">
            <SpectralMark />
            <span className="text-title-sm text-on-surface">Spectral</span>
          </div>
          <div className="space-y-xs">
            <h1 className="text-headline-lg text-on-surface">Sign in</h1>
            <p className="text-body-md text-text-secondary">
              Choose a user to continue to your workspace.
            </p>
          </div>
        </header>

        <SignInPicker users={users} />
      </section>
    </main>
  );
}
