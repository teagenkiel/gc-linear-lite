"use client";

import type React from "react";
import { useCallback, useEffect, useState } from "react";

import type { TaskDirtyFields } from "@/components/forms/TaskForm";
import { TaskForm } from "@/components/forms/TaskForm";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/primitives/AlertDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/primitives/Dialog";
import type { TaskFormValues, TaskValidationErrors } from "@/lib/schemas/task";
import type { TaskAssignee } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type TaskDialogProps = {
  open: boolean;
  sessionKey: string | number;
  title: string;
  description: string;
  identifier?: string;
  defaultValues: TaskFormValues;
  initialDraft?: TaskFormValues;
  members: ReadonlyArray<TeamMember>;
  formerAssignee?: TaskAssignee | null;
  serverError?: string | null;
  serverFieldErrors?: TaskValidationErrors;
  submitLabel?: string;
  returnFocusToRef?: React.RefObject<HTMLElement | null>;
  getReturnFocusElement?: () => HTMLElement | null;
  onSubmit: (values: TaskFormValues, dirtyFields: TaskDirtyFields) => void;
  onRequestClose: () => void;
};

// TODO: Extract a generic global dialog component once there are more than two dialog instances.
export const TaskDialog: React.FC<TaskDialogProps> = ({
  open,
  sessionKey,
  title,
  description,
  identifier,
  defaultValues,
  initialDraft,
  members,
  formerAssignee,
  serverError,
  serverFieldErrors,
  submitLabel = "Save",
  returnFocusToRef,
  getReturnFocusElement,
  onSubmit,
  onRequestClose,
}) => {
  const [isDirty, setIsDirty] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  useEffect(() => {
    if (!open || !isDirty) {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent): void {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [open, isDirty]);

  const resolveReturnFocusTarget = useCallback((): HTMLElement | null => {
    if (getReturnFocusElement) {
      return getReturnFocusElement();
    }
    return returnFocusToRef?.current ?? null;
  }, [getReturnFocusElement, returnFocusToRef]);

  const restoreFocus = useCallback(() => {
    const target = resolveReturnFocusTarget();
    if (target) {
      requestAnimationFrame(() => {
        target.focus();
      });
    }
  }, [resolveReturnFocusTarget]);

  const attemptClose = useCallback(() => {
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    setConfirmDiscardOpen(false);
    setIsDirty(false);
    onRequestClose();
  }, [isDirty, onRequestClose]);

  function handleDialogOpenChange(nextOpen: boolean): void {
    if (!nextOpen) {
      if (confirmDiscardOpen) {
        return;
      }
      attemptClose();
    }
  }

  function handleDiscardConfirm(): void {
    setConfirmDiscardOpen(false);
    setIsDirty(false);
    onRequestClose();
    restoreFocus();
  }

  function handleFormSubmit(
    values: TaskFormValues,
    dirtyFields: TaskDirtyFields,
  ): void {
    setConfirmDiscardOpen(false);
    setIsDirty(false);
    onSubmit(values, dirtyFields);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogOpenChange}>
        <DialogContent
          onCloseAutoFocus={(event) => {
            const target = resolveReturnFocusTarget();
            if (target) {
              event.preventDefault();
              target.focus();
            }
          }}
        >
          <DialogHeader>
            <div className="gap-sm flex items-center">
              {identifier ? (
                <span className="bg-surface-muted px-xs text-mono-sm text-text-secondary rounded-sm py-0.5 font-mono">
                  {identifier}
                </span>
              ) : null}
              <DialogTitle>{title}</DialogTitle>
            </div>
            <DialogDescription className="sr-only">
              {description}
            </DialogDescription>
          </DialogHeader>

          {open ? (
            <TaskForm
              key={sessionKey}
              defaultValues={defaultValues}
              initialDraft={initialDraft}
              members={members}
              formerAssignee={formerAssignee}
              serverError={serverError}
              serverFieldErrors={serverFieldErrors}
              submitLabel={submitLabel}
              onSubmit={handleFormSubmit}
              onDirtyChange={setIsDirty}
              onCancel={attemptClose}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Your unsaved task draft will be lost if you close this dialog.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={handleDiscardConfirm}>
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
