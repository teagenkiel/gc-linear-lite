"use client";

import { usePathname } from "next/navigation";
import type React from "react";
import {
  Fragment,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/primitives/Dialog";
import { cn } from "@/lib/utils";

export type DialogSize = "md" | "lg" | "xl";

export type DialogRequest = {
  /** Unique dispatch key; also used as the React key so reopening resets inner state. */
  key: string;
  title: string;
  /** Optional mono badge rendered beside the title (e.g. Task Identifier). */
  titleBadge?: string;
  description?: string;
  /** Render the description visually hidden (sr-only). Defaults to true. */
  hideDescription?: boolean;
  size?: DialogSize;
  contentClassName?: string;
  titleClassName?: string;
  content: React.ReactNode;
  returnFocusToRef?: React.RefObject<HTMLElement | null>;
  getReturnFocusElement?: () => HTMLElement | null;
  shouldSuppressReturnFocus?: () => boolean;
  onOpenAutoFocus?: (event: Event) => void;
  onClose?: () => void;
};

export type CloseDialogOptions = {
  force?: boolean;
};

export type DialogContextValue = {
  activeDialogKey: string | null;
  isDialogOpenRef: React.RefObject<boolean>;
  openDialog: (request: DialogRequest) => void;
  closeDialog: (options?: CloseDialogOptions) => void;
  registerBeforeClose: (key: string, guard: () => boolean) => () => void;
};

const DIALOG_SIZE_CLASSES: Record<DialogSize, string> = {
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
};

function isFocusableElement(element: Element | null): element is HTMLElement {
  return (
    element !== null &&
    element !== document.body &&
    "focus" in element &&
    typeof element.focus === "function"
  );
}

function getActiveHtmlElement(): HTMLElement | null {
  if (typeof document === "undefined") {
    return null;
  }

  return isFocusableElement(document.activeElement)
    ? document.activeElement
    : null;
}

function restoreFocusElement(target: HTMLElement): void {
  target.setAttribute("data-restoring-focus", "true");
  try {
    target.focus({ preventScroll: true });
  } finally {
    target.removeAttribute("data-restoring-focus");
  }
}

export const DialogContext = createContext<DialogContextValue | null>(null);

type DialogProviderProps = {
  children: React.ReactNode;
};

export const DialogProvider: React.FC<DialogProviderProps> = ({ children }) => {
  const pathname = usePathname();
  const [activeDialog, setActiveDialog] = useState<DialogRequest | null>(null);

  const isDialogOpenRef = useRef(false);
  const activeDialogRef = useRef<DialogRequest | null>(null);
  const closingDialogRef = useRef<DialogRequest | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const beforeCloseRef = useRef<{ key: string; guard: () => boolean } | null>(
    null,
  );

  const openDialog = useCallback((request: DialogRequest) => {
    if (!isDialogOpenRef.current) {
      previouslyFocusedRef.current = getActiveHtmlElement();
    }

    closingDialogRef.current = null;
    beforeCloseRef.current = null;
    isDialogOpenRef.current = true;
    activeDialogRef.current = request;
    setActiveDialog(request);
  }, []);

  const closeDialog = useCallback((options?: CloseDialogOptions) => {
    const current = activeDialogRef.current;
    if (!current) {
      return;
    }

    if (
      !options?.force &&
      beforeCloseRef.current?.key === current.key &&
      !beforeCloseRef.current.guard()
    ) {
      return;
    }

    closingDialogRef.current = current;
    activeDialogRef.current = null;
    beforeCloseRef.current = null;
    isDialogOpenRef.current = false;
    setActiveDialog(null);
    current.onClose?.();
  }, []);

  const registerBeforeClose = useCallback(
    (key: string, guard: () => boolean) => {
      const entry = { key, guard };
      beforeCloseRef.current = entry;

      return () => {
        if (beforeCloseRef.current === entry) {
          beforeCloseRef.current = null;
        }
      };
    },
    [],
  );

  useEffect(() => {
    if (activeDialogRef.current) {
      closeDialog({ force: true });
    }
  }, [pathname, closeDialog]);

  const activeDialogKey = activeDialog?.key ?? null;

  const value = useMemo<DialogContextValue>(
    () => ({
      activeDialogKey,
      isDialogOpenRef,
      openDialog,
      closeDialog,
      registerBeforeClose,
    }),
    [activeDialogKey, openDialog, closeDialog, registerBeforeClose],
  );

  const sizeClass = DIALOG_SIZE_CLASSES[activeDialog?.size ?? "xl"];
  const hideDescription = activeDialog?.hideDescription ?? true;

  return (
    <DialogContext.Provider value={value}>
      {children}

      <Dialog
        open={activeDialog !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            closeDialog();
          }
        }}
      >
        <DialogContent
          className={cn(sizeClass, activeDialog?.contentClassName)}
          onOpenAutoFocus={(event) => {
            activeDialogRef.current?.onOpenAutoFocus?.(event);
          }}
          onCloseAutoFocus={(event) => {
            const closing = closingDialogRef.current;
            closingDialogRef.current = null;
            const previousFocus = previouslyFocusedRef.current;
            previouslyFocusedRef.current = null;

            if (closing?.shouldSuppressReturnFocus?.()) {
              event.preventDefault();
              return;
            }

            const target =
              closing?.getReturnFocusElement?.() ??
              closing?.returnFocusToRef?.current ??
              (previousFocus?.isConnected ? previousFocus : null);

            if (target) {
              event.preventDefault();
              restoreFocusElement(target);
            }
          }}
        >
          <DialogHeader>
            {activeDialog?.titleBadge ? (
              <div className="gap-sm flex items-center">
                <span className="bg-surface-muted px-xs text-mono-sm text-text-secondary rounded-sm py-0.5 font-mono">
                  {activeDialog.titleBadge}
                </span>
                <DialogTitle className={activeDialog.titleClassName}>
                  {activeDialog.title}
                </DialogTitle>
              </div>
            ) : (
              <DialogTitle className={activeDialog?.titleClassName}>
                {activeDialog?.title ?? ""}
              </DialogTitle>
            )}

            <DialogDescription
              className={hideDescription ? "sr-only" : undefined}
            >
              {activeDialog?.description ?? activeDialog?.title ?? ""}
            </DialogDescription>
          </DialogHeader>

          {activeDialog ? (
            <Fragment key={activeDialog.key}>{activeDialog.content}</Fragment>
          ) : null}
        </DialogContent>
      </Dialog>
    </DialogContext.Provider>
  );
};
