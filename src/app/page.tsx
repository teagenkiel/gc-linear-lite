import type { ReactNode } from "react";

export default function HomePage(): ReactNode {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-md space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          GC Linear Lite
        </h1>
        <p className="text-sm">
          Project skeleton is up and running. Design tokens and workspace views
          are coming next.
        </p>
      </div>
    </main>
  );
}
