"use client";

import { Plus } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { TaskDialog } from "@/components/forms/TaskDialog";
import type { TaskDirtyFields } from "@/components/forms/TaskForm";
import { Button } from "@/components/primitives/Button";
import { CollapsibleSection } from "@/components/primitives/CollapsibleSection";
import { BacklogGrid } from "@/components/views/BacklogGrid";
import { InProgressGrid } from "@/components/views/InProgressGrid";
import { useAdvanceTaskStatus } from "@/hooks/mutations/useAdvanceTaskStatus";
import { useCreateTask } from "@/hooks/mutations/useCreateTask";
import type { UpdateTaskVariables } from "@/hooks/mutations/useUpdateTask";
import { useUpdateTask } from "@/hooks/mutations/useUpdateTask";
import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import { useTaskQueryParam } from "@/hooks/useTaskQueryParam";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import type { TaskFormValues, UpdateTaskInput } from "@/lib/schemas/task";
import {
  DEFAULT_TASK_FORM_VALUES,
  applyTaskPatchToFormValues,
  buildTaskUpdatePatch,
  taskToFormValues,
  toCreateTaskInput,
} from "@/lib/schemas/task";
import type { Task } from "@/lib/types/task";
import { TaskStatus, getNextTaskStatus } from "@/lib/types/task";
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
};

type EditRecoveryState = {
  taskIdentifier: string;
  sessionKey: number;
  patch: UpdateTaskInput;
  serverError: string;
};

type TeamHomeErrorBannerProps = {
  message: string;
  onRetry: () => void;
};

const TeamHomeErrorBanner: React.FC<TeamHomeErrorBannerProps> = ({
  message,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="border-error-ink/25 bg-error-surface px-lg py-md gap-md flex flex-col items-start justify-between rounded-lg border sm:flex-row sm:items-center"
    >
      <p className="text-body-md text-error-ink">{message}</p>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
};

const TeamHomeSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading tasks"
      className="space-y-lg"
    >
      <div className="border-border bg-surface p-md space-y-md rounded-lg border">
        <div className="bg-surface-muted h-5 w-28 animate-pulse rounded-sm" />
        <div className="gap-sm flex flex-wrap">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="w-task-card-width bg-surface-muted h-16 animate-pulse rounded-md"
            />
          ))}
        </div>
      </div>

      <div className="border-border bg-surface p-md space-y-md rounded-lg border">
        <div className="bg-surface-muted h-5 w-24 animate-pulse rounded-sm" />
        <div className="gap-sm grid grid-cols-[repeat(auto-fill,var(--spacing-task-card-width))]">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="w-task-card-width bg-surface-muted h-16 animate-pulse rounded-md"
            />
          ))}
        </div>
      </div>
    </div>
  );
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
  const [isInProgressExpanded, setIsInProgressExpanded] = useState(true);
  const [advanceError, setAdvanceError] = useState<{
    taskId: string;
    message: string;
  } | null>(null);
  const [failedEditsByIdentifier, setFailedEditsByIdentifier] = useState<
    Record<string, EditRecoveryState>
  >({});

  const {
    data: tasks,
    isPending,
    isError,
    error,
    refetch,
  } = useTeamTasks(team.id);
  const { taskIdentifier, setTaskIdentifier } = useTaskQueryParam();
  const { selectedTaskId, pinTask, clearSelection, registerTeamSurface } =
    useTaskQuickView();

  const isCurrentUserMember = members.some(
    (member) => member.id === currentUserId,
  );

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
      const serverError =
        mutationError instanceof Error
          ? mutationError.message
          : "Could not save task.";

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

  const handleAdvanceError = useCallback(
    (mutationError: Error, variables: { taskId: string }) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : "Could not advance task status.";
      setAdvanceError({ taskId: variables.taskId, message });
      pinTask(variables.taskId);
    },
    [pinTask],
  );

  const advanceTaskStatusMutation = useAdvanceTaskStatus({
    teamId: team.id,
    members,
    currentUserId,
    onAdvanceError: handleAdvanceError,
  });

  const advanceTaskMutate = advanceTaskStatusMutation.mutate;
  const isAdvancingTask = advanceTaskStatusMutation.isPending;

  const isCreatePending = createTaskMutation.isPending;

  const normalizedParam = taskIdentifier?.toUpperCase() ?? null;
  const editingTask =
    normalizedParam && tasks
      ? (tasks.find(
          (task) => task.identifier.toUpperCase() === normalizedParam,
        ) ?? null)
      : null;

  const openTaskByIdentifier = useCallback(
    (identifier: string) => {
      isAnyDialogOpenRef.current = true;
      lastSubmittedEditSessionRef.current = null;
      lastEditedIdentifierRef.current = identifier;
      editSessionCounterRef.current += 1;
      setEditSessionKey(editSessionCounterRef.current);
      setTaskIdentifier(identifier);
    },
    [setTaskIdentifier],
  );

  const handleEditTask = useCallback(
    (task: Task) => {
      if (task.id.startsWith("optimistic-")) {
        return;
      }

      openTaskByIdentifier(task.identifier);
    },
    [openTaskByIdentifier],
  );

  const handleClearAdvanceError = useCallback(() => {
    setAdvanceError(null);
  }, []);

  const handleAdvanceTask = useCallback(
    (task: Task) => {
      if (task.id.startsWith("optimistic-")) {
        return;
      }

      const nextStatus = getNextTaskStatus(task.status);
      if (!nextStatus) {
        return;
      }

      if (
        task.status === TaskStatus.Open &&
        task.assignee === null &&
        !isCurrentUserMember
      ) {
        return;
      }

      setAdvanceError(null);

      if (task.status === TaskStatus.Open) {
        setIsInProgressExpanded(true);
      }

      advanceTaskMutate({ taskId: task.id });

      if (nextStatus === TaskStatus.Done) {
        clearSelection();
        return;
      }

      // Follow the moved card optimistically: keep it selected, scroll into view, and move focus to it.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const selector = `button[data-task-id="${CSS.escape(task.id)}"]`;
          const card = document.querySelector<HTMLButtonElement>(selector);
          if (card) {
            const prefersReducedMotion = window.matchMedia(
              "(prefers-reduced-motion: reduce)",
            ).matches;
            card.scrollIntoView({
              block: "nearest",
              inline: "nearest",
              behavior: prefersReducedMotion ? "auto" : "smooth",
            });
            card.focus({ preventScroll: true });
          }
        });
      });
    },
    [isCurrentUserMember, advanceTaskMutate, clearSelection],
  );

  useEffect(() => {
    registerTeamSurface({
      teamId: team.id,
      isCurrentUserMember,
      isAdvancingTask,
      advanceError,
      onEditTask: handleEditTask,
      onAdvanceTask: handleAdvanceTask,
      onClearAdvanceError: handleClearAdvanceError,
    });
  }, [
    team.id,
    isCurrentUserMember,
    isAdvancingTask,
    advanceError,
    handleEditTask,
    handleAdvanceTask,
    handleClearAdvanceError,
    registerTeamSurface,
  ]);

  useEffect(() => {
    return () => {
      registerTeamSurface(null);
    };
  }, [registerTeamSurface]);

  useEffect(() => {
    isAnyDialogOpenRef.current = createDialog.open || editingTask !== null;
  }, [createDialog.open, editingTask]);

  // Clear selection if the selected task leaves Team Home (e.g. moved to Done).
  useEffect(() => {
    if (!selectedTaskId || !tasks) {
      return;
    }

    const selectedTask = tasks.find((task) => task.id === selectedTaskId);
    if (!selectedTask || selectedTask.status === TaskStatus.Done) {
      clearSelection();
    }
  }, [selectedTaskId, tasks, clearSelection]);

  const activeEditKey = editingTask?.identifier.toUpperCase() ?? null;
  const activeEditRecovery = activeEditKey
    ? (failedEditsByIdentifier[activeEditKey] ?? null)
    : null;

  const backgroundFailedEdits = Object.values(failedEditsByIdentifier).filter(
    (entry) => entry.taskIdentifier.toUpperCase() !== activeEditKey,
  );

  const memberIds = new Set(members.map((member) => member.id));
  const visibleTasks = (tasks ?? []).filter(
    (task) => task.status !== TaskStatus.Done,
  );
  const inProgressTasks = visibleTasks.filter(
    (task) =>
      task.status !== TaskStatus.Open &&
      task.assignee !== null &&
      memberIds.has(task.assignee.id),
  );
  const backlogTasks = visibleTasks.filter(
    (task) => task.status === TaskStatus.Open,
  );

  const loadErrorMessage =
    error instanceof Error ? error.message : "Failed to load tasks.";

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
    }));
  }

  function handleCloseCreateDialog(): void {
    isAnyDialogOpenRef.current = editingTask !== null;
    setCreateDialog((prev) => ({
      ...prev,
      open: false,
      initialDraft: undefined,
      serverError: null,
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
    }));

    createTaskMutation.mutate(toCreateTaskInput(values), {
      onError: (mutationError) => {
        isAnyDialogOpenRef.current = true;
        setCreateDialog((prev) => ({
          open: true,
          sessionKey: prev.sessionKey + 1,
          initialDraft: values,
          serverError:
            mutationError instanceof Error
              ? mutationError.message
              : "Could not create task.",
        }));
      },
      onSettled: () => {
        isCreateInFlightRef.current = false;
      },
    });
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
    const quickViewEditButton = document.querySelector<HTMLButtonElement>(
      'button[data-quickview-edit-button="true"]',
    );
    if (quickViewEditButton) {
      return quickViewEditButton;
    }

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
      <header className="border-border bg-surface px-lg py-md sm:px-xl gap-md flex items-center justify-between border-b">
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

      <main className="px-lg py-lg sm:px-xl space-y-lg flex-1">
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

        {isPending ? (
          <TeamHomeSkeleton />
        ) : isError && tasks === undefined ? (
          <TeamHomeErrorBanner
            message={loadErrorMessage}
            onRetry={() => void refetch()}
          />
        ) : (
          <div className="space-y-lg">
            {isError ? (
              <TeamHomeErrorBanner
                message={`Could not refresh tasks. ${loadErrorMessage}`}
                onRetry={() => void refetch()}
              />
            ) : null}

            <CollapsibleSection
              title="In progress"
              count={inProgressTasks.length}
              expanded={isInProgressExpanded}
              onExpandedChange={setIsInProgressExpanded}
            >
              <InProgressGrid
                tasks={inProgressTasks}
                members={members}
                currentUserId={currentUserId}
              />
            </CollapsibleSection>

            <CollapsibleSection title="Backlog" count={backlogTasks.length}>
              <BacklogGrid tasks={backlogTasks} />
            </CollapsibleSection>
          </div>
        )}
      </main>

      <TaskDialog
        open={createDialog.open}
        mode="create"
        sessionKey={createDialog.sessionKey}
        title="New task"
        description={`Create a new task for ${team.name}.`}
        defaultValues={DEFAULT_TASK_FORM_VALUES}
        initialDraft={createDialog.initialDraft}
        members={members}
        serverError={createDialog.serverError}
        returnFocusToRef={newTaskButtonRef}
        onSubmit={handleCreateSubmit}
        onRequestClose={handleCloseCreateDialog}
      />

      <TaskDialog
        open={editingTask !== null}
        mode="edit"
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
        getReturnFocusElement={getEditReturnFocusElement}
        onSubmit={handleEditSubmit}
        onRequestClose={handleCloseEditDialog}
      />
    </div>
  );
};
