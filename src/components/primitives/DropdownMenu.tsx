"use client";

// shadcn/ui primitive, restyled to DESIGN.md tokens.

import {
  CheckboxItem as DropdownMenuCheckboxItemPrimitive,
  Content as DropdownMenuContentPrimitive,
  Group as DropdownMenuGroupPrimitive,
  Item as DropdownMenuItemPrimitive,
  ItemIndicator as DropdownMenuItemIndicatorPrimitive,
  Label as DropdownMenuLabelPrimitive,
  Portal as DropdownMenuPortalPrimitive,
  Root as DropdownMenuRootPrimitive,
  Separator as DropdownMenuSeparatorPrimitive,
  Trigger as DropdownMenuTriggerPrimitive,
} from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import type React from "react";

import { cn } from "@/lib/utils";

export const DropdownMenu: React.FC<
  React.ComponentProps<typeof DropdownMenuRootPrimitive>
> = (props) => {
  return <DropdownMenuRootPrimitive data-slot="dropdown-menu" {...props} />;
};

export const DropdownMenuTrigger: React.FC<
  React.ComponentProps<typeof DropdownMenuTriggerPrimitive>
> = (props) => {
  return (
    <DropdownMenuTriggerPrimitive
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  );
};

export const DropdownMenuGroup: React.FC<
  React.ComponentProps<typeof DropdownMenuGroupPrimitive>
> = (props) => {
  return (
    <DropdownMenuGroupPrimitive data-slot="dropdown-menu-group" {...props} />
  );
};

export const DropdownMenuContent: React.FC<
  React.ComponentProps<typeof DropdownMenuContentPrimitive>
> = ({ className, sideOffset = 4, ...props }) => {
  return (
    <DropdownMenuPortalPrimitive>
      <DropdownMenuContentPrimitive
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(
          "border-border bg-surface p-xs text-on-surface shadow-overlay z-50 max-h-80 min-w-[12rem] overflow-x-hidden overflow-y-auto rounded-lg border",
          className,
        )}
        {...props}
      />
    </DropdownMenuPortalPrimitive>
  );
};

export const DropdownMenuItem: React.FC<
  React.ComponentProps<typeof DropdownMenuItemPrimitive>
> = ({ className, ...props }) => {
  return (
    <DropdownMenuItemPrimitive
      data-slot="dropdown-menu-item"
      className={cn(
        "gap-sm px-sm text-body-md text-on-surface data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent-ink relative flex cursor-default items-center rounded-md py-1.5 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
};

export const DropdownMenuCheckboxItem: React.FC<
  React.ComponentProps<typeof DropdownMenuCheckboxItemPrimitive>
> = ({ className, children, checked, ...props }) => {
  return (
    <DropdownMenuCheckboxItemPrimitive
      data-slot="dropdown-menu-checkbox-item"
      checked={checked}
      className={cn(
        "gap-sm pr-sm text-body-md text-on-surface data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent-ink relative flex cursor-default items-center rounded-md py-1.5 pl-8 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "left-sm border-border-control bg-surface absolute flex h-4 w-4 items-center justify-center rounded-sm border transition-colors duration-150 ease-out",
          checked === true && "border-primary bg-primary text-on-primary",
        )}
      >
        <DropdownMenuItemIndicatorPrimitive>
          <Check aria-hidden="true" className="h-3 w-3 stroke-[2.5]" />
        </DropdownMenuItemIndicatorPrimitive>
      </span>
      {children}
    </DropdownMenuCheckboxItemPrimitive>
  );
};

export const DropdownMenuLabel: React.FC<
  React.ComponentProps<typeof DropdownMenuLabelPrimitive>
> = ({ className, ...props }) => {
  return (
    <DropdownMenuLabelPrimitive
      data-slot="dropdown-menu-label"
      className={cn(
        "px-sm py-xs text-label-sm text-text-secondary select-none",
        className,
      )}
      {...props}
    />
  );
};

export const DropdownMenuSeparator: React.FC<
  React.ComponentProps<typeof DropdownMenuSeparatorPrimitive>
> = ({ className, ...props }) => {
  return (
    <DropdownMenuSeparatorPrimitive
      data-slot="dropdown-menu-separator"
      className={cn("bg-border -mx-xs my-xs h-px", className)}
      {...props}
    />
  );
};
