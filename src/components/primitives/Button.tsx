// shadcn/ui primitive, restyled to DESIGN.md tokens.

import { Slot } from "@radix-ui/react-slot";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import type React from "react";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-xs whitespace-nowrap rounded-md text-label-md transition-colors duration-150 ease-out disabled:pointer-events-none disabled:border-border disabled:bg-surface-muted disabled:text-text-disabled",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed",
        secondary:
          "border border-border-control bg-surface text-on-surface hover:bg-surface-muted",
        destructive:
          "bg-error-ink text-on-primary hover:bg-error-ink/90 active:bg-error-ink",
        ghost:
          "bg-transparent text-text-secondary hover:bg-surface-muted hover:text-on-surface",
      },
      size: {
        default: "h-9 px-md",
        sm: "h-8 px-sm text-label-sm",
        icon: "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export const Button: React.FC<ButtonProps> = ({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  ...props
}) => {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
};
