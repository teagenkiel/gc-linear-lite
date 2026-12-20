"use client";

// shadcn/ui primitive, restyled to DESIGN.md tokens.

import {
  Close as DialogClosePrimitive,
  Content as DialogContentPrimitive,
  Description as DialogDescriptionPrimitive,
  Overlay as DialogOverlayPrimitive,
  Portal as DialogPortalPrimitive,
  Root as DialogRootPrimitive,
  Title as DialogTitlePrimitive,
  Trigger as DialogTriggerPrimitive,
} from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type React from "react";

import { cn } from "@/lib/utils";

export const Dialog: React.FC<
  React.ComponentProps<typeof DialogRootPrimitive>
> = (props) => {
  return <DialogRootPrimitive data-slot="dialog" {...props} />;
};

export const DialogTrigger: React.FC<
  React.ComponentProps<typeof DialogTriggerPrimitive>
> = (props) => {
  return <DialogTriggerPrimitive data-slot="dialog-trigger" {...props} />;
};

export const DialogPortal: React.FC<
  React.ComponentProps<typeof DialogPortalPrimitive>
> = (props) => {
  return <DialogPortalPrimitive data-slot="dialog-portal" {...props} />;
};

export const DialogClose: React.FC<
  React.ComponentProps<typeof DialogClosePrimitive>
> = (props) => {
  return <DialogClosePrimitive data-slot="dialog-close" {...props} />;
};

export const DialogOverlay: React.FC<
  React.ComponentProps<typeof DialogOverlayPrimitive>
> = ({ className, ...props }) => {
  return (
    <DialogOverlayPrimitive
      data-slot="dialog-overlay"
      className={cn("bg-scrim fixed inset-0 z-50", className)}
      {...props}
    />
  );
};

type DialogContentProps = React.ComponentProps<
  typeof DialogContentPrimitive
> & {
  showCloseButton?: boolean;
};

export const DialogContent: React.FC<DialogContentProps> = ({
  className,
  children,
  showCloseButton = true,
  ...props
}) => {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogContentPrimitive
        data-slot="dialog-content"
        className={cn(
          "border-border bg-surface p-xl text-on-surface shadow-overlay gap-lg fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogClosePrimitive
            aria-label="Close"
            className="top-lg right-lg text-text-secondary hover:bg-surface-muted hover:text-on-surface absolute inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 ease-out"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </DialogClosePrimitive>
        ) : null}
      </DialogContentPrimitive>
    </DialogPortal>
  );
};

export const DialogHeader: React.FC<React.ComponentProps<"div">> = ({
  className,
  ...props
}) => {
  return (
    <div
      data-slot="dialog-header"
      className={cn("gap-xs pr-2xl flex flex-col text-left", className)}
      {...props}
    />
  );
};

export const DialogFooter: React.FC<React.ComponentProps<"div">> = ({
  className,
  ...props
}) => {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "gap-sm flex flex-col-reverse sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
};

export const DialogTitle: React.FC<
  React.ComponentProps<typeof DialogTitlePrimitive>
> = ({ className, ...props }) => {
  return (
    <DialogTitlePrimitive
      data-slot="dialog-title"
      className={cn("text-headline-md text-on-surface", className)}
      {...props}
    />
  );
};

export const DialogDescription: React.FC<
  React.ComponentProps<typeof DialogDescriptionPrimitive>
> = ({ className, ...props }) => {
  return (
    <DialogDescriptionPrimitive
      data-slot="dialog-description"
      className={cn("text-body-md text-text-secondary", className)}
      {...props}
    />
  );
};
