"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { TaskDialogContent } from "@/components/forms/TaskDialogContent";
import type { TaskDirtyFields } from "@/components/forms/TaskForm";
import { useCreateTask } from "@/hooks/mutations/useCreateTask";
import type { UpdateTaskVariables } from "@/hooks/mutations/useUpdateTask";
import { useUpdateTask } from "@/hooks/mutations/useUpdateTask";
import { useDialog } from "@/hooks/useDialog";
import { useShortcut } from "@/hooks/useShortcut";
import { useTaskQueryParam } from "@/hooks/useTaskQueryParam";
import type { TaskFormValues, UpdateTaskInput } from "@/lib/schemas/task";
import {
  DEFAULT_TASK_FORM_VALUES,
  applyTaskPatchToFormValues,
  buildTaskUpdatePatch,
  taskToFormValues,
  toCreateTaskInput,
} from "@/lib/schemas/task";
import { isOptimisticTask } from "@/lib/tasks/optimistic";
import { ShortcutGroup } from "@/lib/types/shortcut";
import type { Task } from "@/lib/types/task";
import type { Team, TeamMember } from "@/lib/types/team";
import type { DialogCloseReason } from "@/providers/DialogProvider";

export type EditRecoveryState = {
  taskIdentifier: string;
  sessionKey: number;
  patch: UpdateTaskInput;
  serverError: string;
};

export type FailedCreateDraft = {
  values: TaskFormValues;
  serverError: string;
};

type UseTaskDialogsOptions = {
  team: Pick<Team, "id" | "name" | "key">;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
  tasks: ReadonlyArray<Task> | undefined;
  newTaskButtonRef: React.RefObject<HTMLButtonElement | null>;
};

export function useTaskDialogs({
  team,
  members,
  currentUserId,
  tasks,
  newTaskButtonRef,
}: UseTaskDialogsOptions) {
  const isCreateInFlightRef = useRef(false);
  const createSessionCounterRef = useRef(0);
  const lastEditedIdentifierRef = useRef<string | null>(null);
  const lastSubmittedEditSessionRef = useRef<number | null>(null);
  const lastClosedEditDialogKeyRef = useRef<string | null>(null);
  const editSessionCounterRef = useRef(0);

  const [editSessionKey, setEditSessionKey] = useState(0);
  const [failedCreateDraft, setFailedCreateDraft] =
    useState<FailedCreateDraft | null>(null);
  const [failedEditsByIdentifier, setFailedEditsByIdentifier] = useState<
    Record<string, EditRecoveryState>
  >({});

  const { openDialog, closeDialog, activeDialogKey, isDialogOpenRef } =
    useDialog();
  const { taskIdentifier, setTaskIdentifier } = useTaskQueryParam();

  const createTaskMutation = useCreateTask({
    teamId: team.id,
    teamKey: team.key,
    currentUserId,
    members,
  });

  const handleEditMutationError = useCallback(
    (mutationError: Error, variables: UpdateTaskVariables) => {
      editSessionCounterRef.current += 1;
      const recoverySessionKey = editSessionCounterRef.current;
      const key = variables.taskIdentifier.toUpperCase();
      const serverError = mutationError.message || "Could not save task.";

      setFailedEditsByIdentifier((prev) => ({
        ...prev,
        [key]: {
          taskIdentifier: variables.taskIdentifier,
          sessionKey: recoverySessionKey,
          patch: variables.patch,
          serverError,
        },
      }));

      const isSameSession =
        variables.submittedSession === lastSubmittedEditSessionRef.current;

      if (!isDialogOpenRef.current && isSameSession) {
        setEditSessionKey(recoverySessionKey);
        setTaskIdentifier(variables.taskIdentifier);
      }
    },
    [isDialogOpenRef, setTaskIdentifier],
  );

  const updateTaskMutation = useUpdateTask({
    teamId: team.id,
    members,
    onUpdateError: handleEditMutationError,
  });

  const isCreatePending = createTaskMutation.isPending;

  const normalizedParam = taskIdentifier?.toUpperCase() ?? null;
  const editingTask =
    normalizedParam && tasks
      ? (tasks.find(
          (task) => task.identifier.toUpperCase() === normalizedParam,
        ) ?? null)
      : null;

  const clearFailedEdit = useCallback((identifier: string) => {
    const key = identifier.toUpperCase();
    setFailedEditsByIdentifier((prev) => {
      if (!(key in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const openTaskByIdentifier = useCallback(
    (identifier: string) => {
      lastSubmittedEditSessionRef.current = null;
      lastEditedIdentifierRef.current = identifier;
      editSessionCounterRef.current += 1;
      setEditSessionKey(editSessionCounterRef.current);
      setTaskIdentifier(identifier);
    },
    [setTaskIdentifier],
  );

  const openEditTask = useCallback(
    (task: Task) => {
      if (isOptimisticTask(task)) {
        return;
      }

      openTaskByIdentifier(task.identifier);
    },
    [openTaskByIdentifier],
  );

  const handleCloseEditDialog = useCallback(
    (
      closedDialogKey: string,
      closedIdentifier: string,
      reason: DialogCloseReason,
    ) => {
      if (reason === "navigation") {
        return;
      }

      lastClosedEditDialogKeyRef.current = closedDialogKey;
      lastEditedIdentifierRef.current = closedIdentifier;

      if (reason === "dismiss") {
        lastSubmittedEditSessionRef.current = null;
        clearFailedEdit(closedIdentifier);
      }

      setTaskIdentifier(null);
    },
    [clearFailedEdit, setTaskIdentifier],
  );

  const getEditReturnFocusElement = useCallback((): HTMLElement | null => {
    const targetIdentifier =
      editingTask?.identifier ?? lastEditedIdentifierRef.current;
    if (targetIdentifier) {
      const selector = `button[data-task-identifier="${CSS.escape(targetIdentifier)}"]`;
      const card = document.querySelector<HTMLButtonElement>(selector);
      if (card) {
        return card;
      }
    }

    return document.querySelector<HTMLButtonElement>(
      'button[data-quickview-edit-button="true"]',
    );
  }, [editingTask]);

  const handleEditSubmit = useCallback(
    (
      targetTask: Task,
      values: TaskFormValues,
      dirtyFields: TaskDirtyFields,
    ) => {
      const patch = buildTaskUpdatePatch(values, dirtyFields);

      editSessionCounterRef.current += 1;
      const submittedSession = editSessionCounterRef.current;
      lastSubmittedEditSessionRef.current = submittedSession;
      lastEditedIdentifierRef.current = targetTask.identifier;

      clearFailedEdit(targetTask.identifier);
      closeDialog({ force: true, reason: "programmatic" });

      if (Object.keys(patch).length === 0) {
        lastSubmittedEditSessionRef.current = null;
        return;
      }

      updateTaskMutation.mutate({
        taskId: targetTask.id,
        taskIdentifier: targetTask.identifier,
        patch,
        submittedSession,
      });
    },
    [clearFailedEdit, closeDialog, updateTaskMutation],
  );

  const activeEditKey = editingTask?.identifier.toUpperCase() ?? null;
  const activeEditRecovery = activeEditKey
    ? (failedEditsByIdentifier[activeEditKey] ?? null)
    : null;

  const backgroundFailedEdits = Object.values(failedEditsByIdentifier).filter(
    (entry) => entry.taskIdentifier.toUpperCase() !== activeEditKey,
  );

  const desiredEditDialogKey = editingTask
    ? `task-edit:${editingTask.id}:${activeEditRecovery?.sessionKey ?? editSessionKey}`
    : null;

  useEffect(() => {
    if (editingTask && desiredEditDialogKey) {
      if (
        activeDialogKey === desiredEditDialogKey ||
        lastClosedEditDialogKeyRef.current === desiredEditDialogKey
      ) {
        return;
      }

      const defaultValues = taskToFormValues(editingTask);
      const initialDraft = activeEditRecovery
        ? applyTaskPatchToFormValues(defaultValues, activeEditRecovery.patch)
        : undefined;

      const opened = openDialog({
        key: desiredEditDialogKey,
        title: "Edit task",
        titleBadge: editingTask.identifier,
        description: `Edit task ${editingTask.identifier} in ${team.name}.`,
        size: "xl",
        getReturnFocusElement: getEditReturnFocusElement,
        onClose: (reason) =>
          handleCloseEditDialog(
            desiredEditDialogKey,
            editingTask.identifier,
            reason,
          ),
        content: (
          <TaskDialogContent
            dialogKey={desiredEditDialogKey}
            mode="edit"
            defaultValues={defaultValues}
            initialDraft={initialDraft}
            members={members}
            formerAssignee={editingTask.assignee ?? null}
            serverError={activeEditRecovery?.serverError ?? null}
            onSubmit={(values, dirtyFields) =>
              handleEditSubmit(editingTask, values, dirtyFields)
            }
          />
        ),
      });

      if (!opened) {
        lastClosedEditDialogKeyRef.current = desiredEditDialogKey;
        setTaskIdentifier(null);
      }
      return;
    }

    lastClosedEditDialogKeyRef.current = null;

    if (!editingTask && activeDialogKey?.startsWith("task-edit:")) {
      closeDialog({ force: true, reason: "navigation" });
    }
  }, [
    editingTask,
    desiredEditDialogKey,
    activeDialogKey,
    activeEditRecovery,
    team.name,
    members,
    openDialog,
    closeDialog,
    getEditReturnFocusElement,
    handleCloseEditDialog,
    handleEditSubmit,
    setTaskIdentifier,
  ]);

  function openCreateDialog(recovery?: {
    initialDraft: TaskFormValues;
    serverError: string;
  }): boolean {
    if (!recovery && (isCreateInFlightRef.current || isCreatePending)) {
      return false;
    }

    lastSubmittedEditSessionRef.current = null;
    createSessionCounterRef.current += 1;
    const dialogKey = `task-create:${createSessionCounterRef.current}`;

    const opened = openDialog({
      key: dialogKey,
      title: "New task",
      description: `Create a new task for ${team.name}.`,
      size: "xl",
      returnFocusToRef: newTaskButtonRef,
      content: (
        <TaskDialogContent
          dialogKey={dialogKey}
          mode="create"
          defaultValues={DEFAULT_TASK_FORM_VALUES}
          initialDraft={recovery?.initialDraft}
          members={members}
          serverError={recovery?.serverError ?? null}
          onSubmit={(values) => handleCreateSubmit(values)}
        />
      ),
    });

    if (opened) {
      setFailedCreateDraft(null);
    }

    return opened;
  }

  function handleCreateSubmit(values: TaskFormValues): void {
    if (isCreateInFlightRef.current) {
      return;
    }

    isCreateInFlightRef.current = true;
    setFailedCreateDraft(null);
    closeDialog({ force: true, reason: "programmatic" });

    createTaskMutation.mutate(toCreateTaskInput(values), {
      onError: (mutationError) => {
        const serverError = mutationError.message || "Could not create task.";

        if (
          isDialogOpenRef.current ||
          !openCreateDialog({ initialDraft: values, serverError })
        ) {
          setFailedCreateDraft({ values, serverError });
        }
      },
      onSettled: () => {
        isCreateInFlightRef.current = false;
      },
    });
  }

  useShortcut({
    id: "task-create",
    keys: ["c"],
    label: "New task",
    group: ShortcutGroup.General,
    order: 10,
    handler: (event) => {
      event.preventDefault();
      openCreateDialog();
    },
  });

  function reopenFailedCreate(): void {
    if (!failedCreateDraft) {
      return;
    }

    openCreateDialog({
      initialDraft: failedCreateDraft.values,
      serverError: failedCreateDraft.serverError,
    });
  }

  return {
    isCreatePending,
    failedCreateDraft,
    backgroundFailedEdits,
    openCreateDialog: () => openCreateDialog(),
    reopenFailedCreate,
    dismissFailedCreate: () => setFailedCreateDraft(null),
    openEditTask,
    openTaskByIdentifier,
    dismissFailedEdit: clearFailedEdit,
  };
}
