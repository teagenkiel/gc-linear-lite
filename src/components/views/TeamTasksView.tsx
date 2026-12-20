"use client";

import { Plus } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { TaskDialog } from "@/components/forms/TaskDialog";
import type { TaskDirtyFields } from "@/components/forms/TaskForm";
import { Button } from "@/components/primitives/Button";
import { TaskList } from "@/components/views/TaskList";
import { useCreateTask } from "@/hooks/mutations/useCreateTask";
import type { UpdateTaskVariables } from "@/hooks/mutations/useUpdateTask";
import { useUpdateTask } from "@/hooks/mutations/useUpdateTask";
import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import { useTaskQueryParam } from "@/hooks/useTaskQueryParam";
import type {
  TaskFormValues,
  TaskValidationErrors,
  UpdateTaskInput,
} from "@/lib/schemas/task";
import {
  DEFAULT_TASK_FORM_VALUES,
  applyTaskPatchToFormValues,
  buildTaskUpdatePatch,
  taskToFormValues,
} from "@/lib/schemas/task";
import { TaskMutationError } from "@/lib/tasks/errors";
import type { Task } from "@/lib/types/task";
import type { Team, TeamMember } from "@/lib/types/team";

type TeamTasksViewProps = {
  team: Pick<Team, "id" | "name" | "key">;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
};

type CreateDialogState = {
  open: boolean;
  sessionKey: number;
  initialDraft?: TaskFormValues;
  serverError: string | null;
  serverFieldErrors?: TaskValidationErrors;
};

type EditRecoveryState = {
  taskIdentifier: string;
  sessionKey: number;
  patch: UpdateTaskInput;
  serverError: string;
  serverFieldErrors?: TaskValidationErrors;
};

export const TeamTasksView: React.FC<TeamTasksViewProps> = ({
  team,
  members,
  currentUserId,
}) => {
  const newTaskButtonRef = useRef<HTMLButtonElement | null>(null);
  const isCreateInFlightRef = useRef(false);
  const isAnyDialogOpenRef = useRef(false);
  const lastEditedIdentifierRef = useRef<string | null>(null);
  const lastSubmittedEditSessionRef = useRef<number | null>(null);
  const editSessionCounterRef = useRef(0);
  const [createDialog, setCreateDialog] = useState<CreateDialogState>({
    open: false,
    sessionKey: 0,
    serverError: null,
  });
  const [editSessionKey, setEditSessionKey] = useState(0);
  const [failedEditsByIdentifier, setFailedEditsByIdentifier] = useState<
    Record<string, EditRecoveryState>
  >({});

  const { data: tasks } = useTeamTasks(team.id);
  const { taskIdentifier, setTaskIdentifier } = useTaskQueryParam();

  const createTaskMutation = useCreateTask({
    teamId: team.id,
    teamKey: team.key,
    currentUserId,
    members,
  });

  const handleEditMutationError = useCallback(
    (error: Error, variables: UpdateTaskVariables) => {
      editSessionCounterRef.current += 1;
      const recoverySessionKey = editSessionCounterRef.current;
      const key = variables.taskIdentifier.toUpperCase();
      const serverError =
        error instanceof Error ? error.message : "Could not save task.";
      const serverFieldErrors =
        error instanceof TaskMutationError ? error.fieldErrors : undefined;

      setFailedEditsByIdentifier((prev) => ({
        ...prev,
        [key]: {
          taskIdentifier: variables.taskIdentifier,
          sessionKey: recoverySessionKey,
          patch: variables.patch,
          serverError,
          serverFieldErrors,
        },
      }));

      const isSameSession =
        variables.submittedSession === lastSubmittedEditSessionRef.current;

      if (!isAnyDialogOpenRef.current && isSameSession) {
        isAnyDialogOpenRef.current = true;
        setEditSessionKey(recoverySessionKey);
        setTaskIdentifier(variables.taskIdentifier);
      }
    },
    [setTaskIdentifier],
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

  useEffect(() => {
    isAnyDialogOpenRef.current = createDialog.open || editingTask !== null;
  }, [createDialog.open, editingTask]);

  const activeEditKey = editingTask?.identifier.toUpperCase() ?? null;
  const activeEditRecovery = activeEditKey
    ? (failedEditsByIdentifier[activeEditKey] ?? null)
    : null;

  const backgroundFailedEdits = Object.values(failedEditsByIdentifier).filter(
    (entry) => entry.taskIdentifier.toUpperCase() !== activeEditKey,
  );

  function handleOpenCreateDialog(): void {
    if (isCreateInFlightRef.current || isCreatePending) {
      return;
    }

    isAnyDialogOpenRef.current = true;
    lastSubmittedEditSessionRef.current = null;
    setCreateDialog((prev) => ({
      open: true,
      sessionKey: prev.sessionKey + 1,
      serverError: null,
      serverFieldErrors: undefined,
    }));
  }

  function handleCloseCreateDialog(): void {
    isAnyDialogOpenRef.current = editingTask !== null;
    setCreateDialog((prev) => ({
      ...prev,
      open: false,
      initialDraft: undefined,
      serverError: null,
      serverFieldErrors: undefined,
    }));
  }

  function handleCreateSubmit(values: TaskFormValues): void {
    if (isCreateInFlightRef.current) {
      return;
    }

    isCreateInFlightRef.current = true;
    isAnyDialogOpenRef.current = editingTask !== null;

    setCreateDialog((prev) => ({
      ...prev,
      open: false,
      initialDraft: undefined,
      serverError: null,
      serverFieldErrors: undefined,
    }));

    createTaskMutation.mutate(values, {
      onError: (error) => {
        isAnyDialogOpenRef.current = true;
        setCreateDialog((prev) => ({
          open: true,
          sessionKey: prev.sessionKey + 1,
          initialDraft: values,
          serverError:
            error instanceof Error ? error.message : "Could not create task.",
          serverFieldErrors:
            error instanceof TaskMutationError ? error.fieldErrors : undefined,
        }));
      },
      onSettled: () => {
        isCreateInFlightRef.current = false;
      },
    });
  }

  function openTaskByIdentifier(identifier: string): void {
    isAnyDialogOpenRef.current = true;
    lastSubmittedEditSessionRef.current = null;
    lastEditedIdentifierRef.current = identifier;
    editSessionCounterRef.current += 1;
    setEditSessionKey(editSessionCounterRef.current);
    setTaskIdentifier(identifier);
  }

  function handleSelectTask(task: Task): void {
    if (task.id.startsWith("optimistic-")) {
      return;
    }

    openTaskByIdentifier(task.identifier);
  }

  function handleDismissFailedEdit(identifier: string): void {
    const key = identifier.toUpperCase();
    setFailedEditsByIdentifier((prev) => {
      if (!(key in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  const handleCloseEditDialog = useCallback(() => {
    isAnyDialogOpenRef.current = createDialog.open;
    lastSubmittedEditSessionRef.current = null;

    if (editingTask) {
      lastEditedIdentifierRef.current = editingTask.identifier;
      const key = editingTask.identifier.toUpperCase();
      setFailedEditsByIdentifier((prev) => {
        if (!(key in prev)) {
          return prev;
        }
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }

    setTaskIdentifier(null);
  }, [createDialog.open, editingTask, setTaskIdentifier]);

  const getEditReturnFocusElement = useCallback((): HTMLElement | null => {
    const targetIdentifier =
      editingTask?.identifier ?? lastEditedIdentifierRef.current;
    if (!targetIdentifier) {
      return null;
    }

    const selector = `button[data-task-identifier="${CSS.escape(targetIdentifier)}"]`;
    return document.querySelector<HTMLButtonElement>(selector);
  }, [editingTask]);

  function handleEditSubmit(
    values: TaskFormValues,
    dirtyFields: TaskDirtyFields,
  ): void {
    if (!editingTask) {
      return;
    }

    const targetTask = editingTask;
    const patch = buildTaskUpdatePatch(values, dirtyFields);
    const key = targetTask.identifier.toUpperCase();

    editSessionCounterRef.current += 1;
    const submittedSession = editSessionCounterRef.current;
    lastSubmittedEditSessionRef.current = submittedSession;
    lastEditedIdentifierRef.current = targetTask.identifier;
    isAnyDialogOpenRef.current = createDialog.open;

    setFailedEditsByIdentifier((prev) => {
      if (!(key in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setTaskIdentifier(null);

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
  }

  const editDefaultValues = editingTask
    ? taskToFormValues(editingTask)
    : DEFAULT_TASK_FORM_VALUES;

  const editInitialDraft =
    editingTask && activeEditRecovery
      ? applyTaskPatchToFormValues(editDefaultValues, activeEditRecovery.patch)
      : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-border bg-surface px-lg py-lg sm:px-xl gap-md flex items-center justify-between border-b">
        <div className="gap-sm flex min-w-0 items-center">
          <span className="bg-surface-muted px-xs text-mono-sm text-text-secondary rounded-sm py-0.5 font-mono">
            {team.key}
          </span>
          <h1 className="text-headline-lg text-on-surface truncate">
            {team.name}
          </h1>
        </div>

        <Button
          ref={newTaskButtonRef}
          variant="primary"
          aria-disabled={isCreatePending}
          aria-busy={isCreatePending}
          className={
            isCreatePending
              ? "bg-surface-muted text-text-disabled hover:bg-surface-muted active:bg-surface-muted cursor-not-allowed"
              : undefined
          }
          onClick={handleOpenCreateDialog}
        >
          <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>New task</span>
        </Button>
      </header>

      <main className="px-lg py-xl sm:px-xl space-y-md flex-1">
        {backgroundFailedEdits.length > 0 ? (
          <div className="space-y-sm">
            {backgroundFailedEdits.map((failedEdit) => (
              <div
                key={failedEdit.taskIdentifier}
                role="alert"
                className="border-error-ink/25 bg-error-surface px-lg py-md gap-md flex flex-col items-start justify-between rounded-lg border sm:flex-row sm:items-center"
              >
                <p className="text-body-md text-error-ink">
                  <span className="text-mono-sm mr-xs font-mono">
                    {failedEdit.taskIdentifier}
                  </span>
                  <span>could not be saved: {failedEdit.serverError}</span>
                </p>
                <div className="gap-sm flex shrink-0 items-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      openTaskByIdentifier(failedEdit.taskIdentifier)
                    }
                  >
                    Reopen draft
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleDismissFailedEdit(failedEdit.taskIdentifier)
                    }
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <TaskList teamId={team.id} onSelectTask={handleSelectTask} />
      </main>

      <TaskDialog
        open={createDialog.open}
        sessionKey={createDialog.sessionKey}
        title="New task"
        description={`Create a new task for ${team.name}.`}
        defaultValues={DEFAULT_TASK_FORM_VALUES}
        initialDraft={createDialog.initialDraft}
        members={members}
        serverError={createDialog.serverError}
        serverFieldErrors={createDialog.serverFieldErrors}
        returnFocusToRef={newTaskButtonRef}
        onSubmit={handleCreateSubmit}
        onRequestClose={handleCloseCreateDialog}
      />

      <TaskDialog
        open={editingTask !== null}
        sessionKey={`${editingTask?.id ?? "none"}-${activeEditRecovery?.sessionKey ?? editSessionKey}`}
        title="Edit task"
        description={
          editingTask
            ? `Edit task ${editingTask.identifier} in ${team.name}.`
            : `Edit task in ${team.name}.`
        }
        identifier={editingTask?.identifier}
        defaultValues={editDefaultValues}
        initialDraft={editInitialDraft}
        members={members}
        formerAssignee={editingTask?.assignee ?? null}
        serverError={activeEditRecovery?.serverError ?? null}
        serverFieldErrors={activeEditRecovery?.serverFieldErrors}
        getReturnFocusElement={getEditReturnFocusElement}
        onSubmit={handleEditSubmit}
        onRequestClose={handleCloseEditDialog}
      />
    </div>
  );
};
