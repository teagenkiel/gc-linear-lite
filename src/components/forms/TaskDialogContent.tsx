"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";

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
import { useDialog } from "@/hooks/useDialog";
import type { TaskFormValues } from "@/lib/schemas/task";
import type { TaskAssignee } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type TaskDialogContentProps = {
  dialogKey: string;
  mode: "create" | "edit";
  defaultValues: TaskFormValues;
  initialDraft?: TaskFormValues;
  members: ReadonlyArray<TeamMember>;
  formerAssignee?: TaskAssignee | null;
  serverError?: string | null;
  submitLabel?: string;
  onSubmit: (values: TaskFormValues, dirtyFields: TaskDirtyFields) => void;
};

export const TaskDialogContent: React.FC<TaskDialogContentProps> = ({
  dialogKey,
  mode,
  defaultValues,
  initialDraft,
  members,
  formerAssignee,
  serverError,
  submitLabel = "Save",
  onSubmit,
}) => {
  const { closeDialog, registerBeforeClose } = useDialog();
  const isDirtyRef = useRef(false);
  const confirmDiscardOpenRef = useRef(false);
  const isDiscardingRef = useRef(false);

  const [isDirty, setIsDirty] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  useEffect(() => {
    isDirtyRef.current = isDirty;
  }, [isDirty]);

  useEffect(() => {
    confirmDiscardOpenRef.current = confirmDiscardOpen;
  }, [confirmDiscardOpen]);

  useEffect(() => {
    return registerBeforeClose(dialogKey, (reason) => {
      if (confirmDiscardOpenRef.current) {
        return false;
      }

      if (isDirtyRef.current) {
        if (reason === "dismiss") {
          setConfirmDiscardOpen(true);
        }
        return false;
      }

      return true;
    });
  }, [dialogKey, registerBeforeClose]);

  useEffect(() => {
    if (!isDirty) {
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
  }, [isDirty]);

  function handleDiscardConfirm(): void {
    isDiscardingRef.current = true;
    setConfirmDiscardOpen(false);
    setIsDirty(false);
    closeDialog({ force: true, reason: "dismiss" });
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
      <TaskForm
        mode={mode}
        defaultValues={defaultValues}
        initialDraft={initialDraft}
        members={members}
        formerAssignee={formerAssignee}
        serverError={serverError}
        submitLabel={submitLabel}
        onSubmit={handleFormSubmit}
        onDirtyChange={setIsDirty}
        onCancel={() => closeDialog()}
      />

      <AlertDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
      >
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            if (isDiscardingRef.current) {
              event.preventDefault();
              isDiscardingRef.current = false;
            }
          }}
        >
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
