"use client";

// shadcn/ui primitive, restyled to DESIGN.md tokens.

import {
  Content as SelectContentPrimitive,
  Icon as SelectIconPrimitive,
  Item as SelectItemPrimitive,
  ItemIndicator as SelectItemIndicatorPrimitive,
  ItemText as SelectItemTextPrimitive,
  Portal as SelectPortalPrimitive,
  Root as SelectRootPrimitive,
  ScrollDownButton as SelectScrollDownButtonPrimitive,
  ScrollUpButton as SelectScrollUpButtonPrimitive,
  Trigger as SelectTriggerPrimitive,
  Value as SelectValuePrimitive,
  Viewport as SelectViewportPrimitive,
} from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type React from "react";

import { cn } from "@/lib/utils";

export const Select: React.FC<
  React.ComponentProps<typeof SelectRootPrimitive>
> = (props) => {
  return <SelectRootPrimitive data-slot="select" {...props} />;
};

export const SelectValue: React.FC<
  React.ComponentProps<typeof SelectValuePrimitive>
> = (props) => {
  return <SelectValuePrimitive data-slot="select-value" {...props} />;
};

export const SelectTrigger: React.FC<
  React.ComponentProps<typeof SelectTriggerPrimitive>
> = ({ className, children, ...props }) => {
  return (
    <SelectTriggerPrimitive
      data-slot="select-trigger"
      className={cn(
        "border-border-control bg-surface px-md gap-sm text-body-md text-on-surface data-[placeholder]:text-text-disabled aria-[invalid=true]:border-error-ink disabled:bg-surface-muted disabled:text-text-disabled flex h-9 w-full items-center justify-between rounded-md border text-left transition-colors duration-150 ease-out disabled:cursor-not-allowed [&>span]:truncate",
        className,
      )}
      {...props}
    >
      {children}
      <SelectIconPrimitive asChild>
        <ChevronDown
          aria-hidden="true"
          className="text-text-secondary h-4 w-4 shrink-0"
        />
      </SelectIconPrimitive>
    </SelectTriggerPrimitive>
  );
};

export const SelectScrollUpButton: React.FC<
  React.ComponentProps<typeof SelectScrollUpButtonPrimitive>
> = ({ className, ...props }) => {
  return (
    <SelectScrollUpButtonPrimitive
      data-slot="select-scroll-up-button"
      className={cn(
        "py-xs text-text-secondary flex cursor-default items-center justify-center",
        className,
      )}
      {...props}
    >
      <ChevronUp aria-hidden="true" className="h-4 w-4" />
    </SelectScrollUpButtonPrimitive>
  );
};

export const SelectScrollDownButton: React.FC<
  React.ComponentProps<typeof SelectScrollDownButtonPrimitive>
> = ({ className, ...props }) => {
  return (
    <SelectScrollDownButtonPrimitive
      data-slot="select-scroll-down-button"
      className={cn(
        "py-xs text-text-secondary flex cursor-default items-center justify-center",
        className,
      )}
      {...props}
    >
      <ChevronDown aria-hidden="true" className="h-4 w-4" />
    </SelectScrollDownButtonPrimitive>
  );
};

export const SelectContent: React.FC<
  React.ComponentProps<typeof SelectContentPrimitive>
> = ({ className, children, position = "popper", ...props }) => {
  return (
    <SelectPortalPrimitive>
      <SelectContentPrimitive
        data-slot="select-content"
        position={position}
        className={cn(
          "border-border bg-surface text-on-surface shadow-overlay relative z-50 max-h-64 min-w-[8rem] overflow-x-hidden overflow-y-auto rounded-lg border",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
          className,
        )}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectViewportPrimitive
          className={cn(
            "p-xs",
            position === "popper" &&
              "w-full min-w-[var(--radix-select-trigger-width)]",
          )}
        >
          {children}
        </SelectViewportPrimitive>
        <SelectScrollDownButton />
      </SelectContentPrimitive>
    </SelectPortalPrimitive>
  );
};

export const SelectItem: React.FC<
  React.ComponentProps<typeof SelectItemPrimitive>
> = ({ className, children, ...props }) => {
  return (
    <SelectItemPrimitive
      data-slot="select-item"
      className={cn(
        "gap-sm pl-sm text-body-md text-on-surface data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent-ink relative flex w-full cursor-default items-center rounded-md py-1.5 pr-8 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SelectItemTextPrimitive>{children}</SelectItemTextPrimitive>
      <span className="right-sm absolute flex h-4 w-4 items-center justify-center">
        <SelectItemIndicatorPrimitive>
          <Check aria-hidden="true" className="h-4 w-4" />
        </SelectItemIndicatorPrimitive>
      </span>
    </SelectItemPrimitive>
  );
};
