// shadcn/ui primitive, restyled to DESIGN.md tokens.

import type React from "react";

import { cn } from "@/lib/utils";

export type InputProps = React.ComponentProps<"input">;

export const Input: React.FC<InputProps> = ({ className, type, ...props }) => {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-border-control bg-surface px-md text-body-md text-on-surface placeholder:text-text-disabled aria-[invalid=true]:border-error-ink disabled:bg-surface-muted disabled:text-text-disabled flex h-9 w-full rounded-md border transition-colors duration-150 ease-out disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
};
