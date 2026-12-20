import type { ReactNode } from "react";

export function SpectralMark(): ReactNode {
  return (
    <span
      aria-hidden="true"
      className="bg-primary inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md p-1.5"
    >
      <span className="flex h-full w-full items-end justify-between gap-0.5">
        <span className="bg-priority-urgent-accent h-full w-1 rounded-full" />
        <span className="bg-priority-high-accent h-4/5 w-1 rounded-full" />
        <span className="bg-priority-medium-accent h-3/5 w-1 rounded-full" />
        <span className="bg-priority-low-accent h-2/5 w-1 rounded-full" />
      </span>
    </span>
  );
}
