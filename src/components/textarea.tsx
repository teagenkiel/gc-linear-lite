// shadcn/ui primitive, restyled to DESIGN.md tokens.

import type React from "react";

import { cn } from "@/lib/utils";

export type TextareaProps = React.ComponentProps<"textarea">;

export const Textarea: React.FC<TextareaProps> = ({ className, ...props }) => {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-border-control bg-surface px-md py-sm text-body-md text-on-surface placeholder:text-text-disabled aria-[invalid=true]:border-error-ink disabled:bg-surface-muted disabled:text-text-disabled flex min-h-24 w-full resize-y rounded-md border transition-colors duration-150 ease-out disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
};
