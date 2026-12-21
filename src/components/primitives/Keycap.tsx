import type React from "react";

import { cn } from "@/lib/utils";

type KeycapProps = {
  children: React.ReactNode;
  variant?: "default" | "onPrimary";
  decorative?: boolean;
  className?: string;
};

export const Keycap: React.FC<KeycapProps> = ({
  children,
  variant = "default",
  decorative = true,
  className,
}) => {
  return (
    <kbd
      aria-hidden={decorative ? true : undefined}
      className={cn(
        "px-xs text-mono-sm inline-flex min-w-5 items-center justify-center rounded-sm border py-0.5 font-mono leading-none select-none",
        variant === "onPrimary"
          ? "border-on-primary/30 bg-on-primary/15 text-on-primary"
          : "border-border bg-surface-muted text-text-secondary",
        className,
      )}
    >
      {children}
    </kbd>
  );
};
