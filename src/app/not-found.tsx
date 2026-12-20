import Link from "next/link";
import type { ReactNode } from "react";

import { SpectralMark } from "@/components/primitives/SpectralMark";

export default function NotFoundPage(): ReactNode {
  return (
    <main className="bg-canvas px-lg py-2xl flex min-h-screen items-center justify-center">
      <section className="space-y-lg border-border bg-surface p-xl shadow-card w-full max-w-md rounded-lg border">
        <div className="gap-sm flex items-center">
          <SpectralMark />
          <span className="text-title-sm text-on-surface">Spectral</span>
        </div>

        <div className="space-y-xs">
          <p className="text-mono-sm text-text-secondary font-mono">404</p>
          <h1 className="text-headline-lg text-on-surface">Page not found</h1>
          <p className="text-body-md text-text-secondary">
            The workspace or team you requested could not be found.
          </p>
        </div>

        <Link
          href="/"
          className="bg-primary px-md text-label-md text-on-primary hover:bg-primary-hover active:bg-primary-pressed inline-flex h-9 items-center rounded-md transition-colors duration-150 ease-out"
        >
          Return to workspace
        </Link>
      </section>
    </main>
  );
}
