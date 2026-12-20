"use client";

// shadcn/ui primitive, restyled to DESIGN.md tokens.

import {
  Action as AlertDialogActionPrimitive,
  Cancel as AlertDialogCancelPrimitive,
  Content as AlertDialogContentPrimitive,
  Description as AlertDialogDescriptionPrimitive,
  Overlay as AlertDialogOverlayPrimitive,
  Portal as AlertDialogPortalPrimitive,
  Root as AlertDialogRootPrimitive,
  Title as AlertDialogTitlePrimitive,
} from "@radix-ui/react-alert-dialog";
import type React from "react";

import { buttonVariants } from "@/components/primitives/Button";
import { cn } from "@/lib/utils";

export const AlertDialog: React.FC<
  React.ComponentProps<typeof AlertDialogRootPrimitive>
> = (props) => {
  return <AlertDialogRootPrimitive data-slot="alert-dialog" {...props} />;
};

export const AlertDialogPortal: React.FC<
  React.ComponentProps<typeof AlertDialogPortalPrimitive>
> = (props) => {
  return (
    <AlertDialogPortalPrimitive data-slot="alert-dialog-portal" {...props} />
  );
};

export const AlertDialogOverlay: React.FC<
  React.ComponentProps<typeof AlertDialogOverlayPrimitive>
> = ({ className, ...props }) => {
  return (
    <AlertDialogOverlayPrimitive
      data-slot="alert-dialog-overlay"
      className={cn("bg-scrim fixed inset-0 z-50", className)}
      {...props}
    />
  );
};

export const AlertDialogContent: React.FC<
  React.ComponentProps<typeof AlertDialogContentPrimitive>
> = ({ className, ...props }) => {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogContentPrimitive
        data-slot="alert-dialog-content"
        className={cn(
          "border-border bg-surface p-xl text-on-surface shadow-overlay gap-lg fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border",
          className,
        )}
        {...props}
      />
    </AlertDialogPortal>
  );
};

export const AlertDialogHeader: React.FC<React.ComponentProps<"div">> = ({
  className,
  ...props
}) => {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("gap-xs flex flex-col text-left", className)}
      {...props}
    />
  );
};

export const AlertDialogFooter: React.FC<React.ComponentProps<"div">> = ({
  className,
  ...props
}) => {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "gap-sm flex flex-col-reverse sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
};

export const AlertDialogTitle: React.FC<
  React.ComponentProps<typeof AlertDialogTitlePrimitive>
> = ({ className, ...props }) => {
  return (
    <AlertDialogTitlePrimitive
      data-slot="alert-dialog-title"
      className={cn("text-headline-md text-on-surface", className)}
      {...props}
    />
  );
};

export const AlertDialogDescription: React.FC<
  React.ComponentProps<typeof AlertDialogDescriptionPrimitive>
> = ({ className, ...props }) => {
  return (
    <AlertDialogDescriptionPrimitive
      data-slot="alert-dialog-description"
      className={cn("text-body-md text-text-secondary", className)}
      {...props}
    />
  );
};

export const AlertDialogAction: React.FC<
  React.ComponentProps<typeof AlertDialogActionPrimitive>
> = ({ className, ...props }) => {
  return (
    <AlertDialogActionPrimitive
      data-slot="alert-dialog-action"
      className={cn(buttonVariants({ variant: "destructive" }), className)}
      {...props}
    />
  );
};

export const AlertDialogCancel: React.FC<
  React.ComponentProps<typeof AlertDialogCancelPrimitive>
> = ({ className, ...props }) => {
  return (
    <AlertDialogCancelPrimitive
      data-slot="alert-dialog-cancel"
      className={cn(buttonVariants({ variant: "secondary" }), className)}
      {...props}
    />
  );
};
