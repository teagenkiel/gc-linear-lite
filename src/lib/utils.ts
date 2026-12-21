import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Register custom Spectral @theme tokens from globals.css so tailwind-merge
// classifies typography/shadow/spacing tokens properly instead of treating
// custom `text-*` sizes as conflicting with `text-*` color classes.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "headline-lg",
        "headline-md",
        "title-sm",
        "body-lg",
        "body-md",
        "label-md",
        "label-sm",
        "label-xs",
        "caption",
        "mono-sm",
      ],
      shadow: ["card", "overlay"],
      spacing: [
        "xs",
        "sm",
        "md",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "sidebar-width",
        "task-card-size",
        "prose-max",
      ],
    },
  },
});

export function cn(...inputs: Array<ClassValue>): string {
  return twMerge(clsx(inputs));
}

export function hasErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}
