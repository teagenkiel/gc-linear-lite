"use client";

import { Plus } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { SaveViewDialog } from "@/components/forms/SaveViewDialog";
import { TaskDialog } from "@/components/forms/TaskDialog";
import type { TaskDirtyFields } from "@/components/forms/TaskForm";
import { Button } from "@/components/primitives/Button";
import { CollapsibleSection } from "@/components/primitives/CollapsibleSection";
import { BacklogGrid } from "@/components/views/BacklogGrid";
import { InFlightGrid } from "@/components/views/InFlightGrid";
import { SavedViewSelector } from "@/components/views/SavedViewSelector";
import { TeamFilterBar } from "@/components/views/TeamFilterBar";
import { useCreateSavedView } from "@/hooks/mutations/useCreateSavedView";
import { useCreateTask } from "@/hooks/mutations/useCreateTask";
import type { DeleteSavedViewVariables } from "@/hooks/mutations/useDeleteSavedView";
import { useDeleteSavedView } from "@/hooks/mutations/useDeleteSavedView";
import type { UpdateTaskVariables } from "@/hooks/mutations/useUpdateTask";
import { useUpdateTask } from "@/hooks/mutations/useUpdateTask";
import { useSavedViews } from "@/hooks/queries/useSavedViews";
import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import { useTaskFilters } from "@/hooks/useTaskFilters";
import { useTaskQueryParam } from "@/hooks/useTaskQueryParam";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import {
  filterTeamTasks,
  getVisibleInFlightMembers,
} from "@/lib/filters/match";
import { resolveActiveSavedView } from "@/lib/saved-views/active";
import type { TaskFormValues, UpdateTaskInput } from "@/lib/schemas/task";
import {
  DEFAULT_TASK_FORM_VALUES,
  applyTaskPatchToFormValues,
  buildTaskUpdatePatch,
  taskToFormValues,
  toCreateTaskInput,
} from "@/lib/schemas/task";
import { isOptimisticTask } from "@/lib/tasks/optimistic";
import type { TaskFilters } from "@/lib/types/filter";
import type { SavedView } from "@/lib/types/saved-view";
import type { Task } from "@/lib/types/task";
import { TaskStatus, isInFlightStatus } from "@/lib/types/task";
import type { Team, TeamMember } from "@/lib/types/team";
import type { TaskMovedEvent } from "@/providers/TaskQuickViewProvider";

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

type SaveViewDialogState = {
  open: boolean;
  sessionKey: number;
  initialName: string;
  filters: TaskFilters | null;
  serverError: string | null;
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
  const savedViewTriggerRef = useRef<HTMLButtonElement | null>(null);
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
  const [saveViewDialog, setSaveViewDialog] = useState<SaveViewDialogState>({
    open: false,
    sessionKey: 0,
    initialName: "",
    filters: null,
    serverError: null,
  });
  const [savedViewError, setSavedViewError] = useState<string | null>(null);
  const [editSessionKey, setEditSessionKey] = useState(0);
  const [isInFlightExpanded, setIsInFlightExpanded] = useState(true);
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
  const {
    filters,
    hasActiveFilters,
    setFilters,
    toggleFilterValue,
    clearFilters,
  } = useTaskFilters(members);
  const { data: savedViews } = useSavedViews(team.id);
  const { selectedTaskId, clearSelection, registerTeamSurface } =
    useTaskQuickView();

  const createSavedViewMutation = useCreateSavedView({
    teamId: team.id,
    currentUserId,
  });

  const handleDeleteSavedViewError = useCallback(
    (mutationError: Error, variables: DeleteSavedViewVariables) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : "Could not delete view.";
      setSavedViewError(`Could not delete "${variables.viewName}": ${message}`);
    },
    [],
  );

  const deleteSavedViewMutation = useDeleteSavedView({
    teamId: team.id,
    onDeleteError: handleDeleteSavedViewError,
  });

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
      if (isOptimisticTask(task)) {
        return;
      }

      openTaskByIdentifier(task.identifier);
    },
    [openTaskByIdentifier],
  );

  const handleTaskMoved = useCallback((event: TaskMovedEvent) => {
    if (isInFlightStatus(event.toStatus)) {
      setIsInFlightExpanded(true);
    }

    // Scroll the moved (or rolled-back) card into view and move keyboard focus to it.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const selector = `button[data-task-id="${CSS.escape(event.taskId)}"]`;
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
  }, []);

  useEffect(() => {
    registerTeamSurface({
      teamId: team.id,
      onEditTask: handleEditTask,
      onTaskMoved: handleTaskMoved,
    });
  }, [team.id, handleEditTask, handleTaskMoved, registerTeamSurface]);

  useEffect(() => {
    return () => {
      registerTeamSurface(null);
    };
  }, [registerTeamSurface]);

  useEffect(() => {
    isAnyDialogOpenRef.current =
      createDialog.open || editingTask !== null || saveViewDialog.open;
  }, [createDialog.open, editingTask, saveViewDialog.open]);

  const activeEditKey = editingTask?.identifier.toUpperCase() ?? null;
  const activeEditRecovery = activeEditKey
    ? (failedEditsByIdentifier[activeEditKey] ?? null)
    : null;

  const backgroundFailedEdits = Object.values(failedEditsByIdentifier).filter(
    (entry) => entry.taskIdentifier.toUpperCase() !== activeEditKey,
  );

  const visibleMembers = getVisibleInFlightMembers(members, filters);
  const visibleMemberIds = new Set(visibleMembers.map((member) => member.id));
  const visibleTasks = (tasks ?? []).filter(
    (task) => task.status !== TaskStatus.Done,
  );
  const filteredTasks = filterTeamTasks(visibleTasks, filters);
  const inFlightTasks = filteredTasks.filter(
    (task) =>
      isInFlightStatus(task.status) &&
      task.assignee !== null &&
      visibleMemberIds.has(task.assignee.id),
  );
  const backlogTasks = filteredTasks.filter(
    (task) => task.status === TaskStatus.Open,
  );

  // Clear selection if the selected task is no longer visible on either grid
  // (e.g. moved to Done or hidden by active filters).
  useEffect(() => {
    if (!selectedTaskId || !tasks) {
      return;
    }

    const isVisibleOnGrid =
      inFlightTasks.some((task) => task.id === selectedTaskId) ||
      backlogTasks.some((task) => task.id === selectedTaskId);
    if (!isVisibleOnGrid) {
      clearSelection();
    }
  }, [selectedTaskId, tasks, inFlightTasks, backlogTasks, clearSelection]);

  const loadErrorMessage =
    error instanceof Error ? error.message : "Failed to load tasks.";
  const resolvedSavedViews = savedViews ?? [];
  const activeSavedViewState = resolveActiveSavedView(
    filters,
    resolvedSavedViews,
  );

  function handleOpenSaveViewDialog(): void {
    setSavedViewError(null);
    setSaveViewDialog((prev) => ({
      open: true,
      sessionKey: prev.sessionKey + 1,
      initialName: "",
      filters,
      serverError: null,
    }));
  }

  function handleCloseSaveViewDialog(): void {
    setSaveViewDialog((prev) => ({
      ...prev,
      open: false,
      initialName: "",
      filters: null,
      serverError: null,
    }));
  }

  function handleSaveViewSubmit(name: string): void {
    const targetFilters = saveViewDialog.filters ?? filters;
    setSavedViewError(null);
    setSaveViewDialog((prev) => ({
      ...prev,
      open: false,
      initialName: "",
      filters: null,
      serverError: null,
    }));

    createSavedViewMutation.mutate(
      { name, filters: targetFilters },
      {
        onError: (mutationError) => {
          setSaveViewDialog((prev) => ({
            open: true,
            sessionKey: prev.sessionKey + 1,
            initialName: name,
            filters: targetFilters,
            serverError:
              mutationError instanceof Error
                ? mutationError.message
                : "Could not save view.",
          }));
        },
      },
    );
  }

  function handleDeleteSavedView(view: SavedView): void {
    setSavedViewError(null);
    deleteSavedViewMutation.mutate({
      viewId: view.id,
      viewName: view.name,
    });
  }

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
      <header className="border-border bg-surface px-lg py-md sm:px-xl space-y-sm border-b">
        <div className="gap-md flex items-center justify-between">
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
        </div>

        <TeamFilterBar
          filters={filters}
          members={members}
          currentUserId={currentUserId}
          leadingSlot={
            <SavedViewSelector
              savedViews={resolvedSavedViews}
              activeState={activeSavedViewState}
              triggerRef={savedViewTriggerRef}
              onSelectFilters={setFilters}
              onRequestSaveView={handleOpenSaveViewDialog}
              onDeleteView={handleDeleteSavedView}
            />
          }
          onToggleFilter={toggleFilterValue}
          onClearFilters={clearFilters}
        />

        {savedViewError ? (
          <div
            role="alert"
            className="border-error-ink/25 bg-error-surface px-md py-xs gap-md flex items-center justify-between rounded-md border"
          >
            <p className="text-caption text-error-ink">{savedViewError}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSavedViewError(null)}
            >
              Dismiss
            </Button>
          </div>
        ) : null}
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
              title="In Flight"
              count={inFlightTasks.length}
              expanded={isInFlightExpanded}
              onExpandedChange={setIsInFlightExpanded}
            >
              <InFlightGrid
                tasks={inFlightTasks}
                members={visibleMembers}
                currentUserId={currentUserId}
                emptyMessage={
                  hasActiveFilters && members.length > 0
                    ? "No matching members"
                    : undefined
                }
              />
            </CollapsibleSection>

            <CollapsibleSection title="Backlog" count={backlogTasks.length}>
              <BacklogGrid
                tasks={backlogTasks}
                emptyMessage={
                  hasActiveFilters ? "No matching tasks" : undefined
                }
              />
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

      <SaveViewDialog
        open={saveViewDialog.open}
        sessionKey={saveViewDialog.sessionKey}
        initialName={saveViewDialog.initialName}
        existingNames={resolvedSavedViews.map((view) => view.name)}
        serverError={saveViewDialog.serverError}
        returnFocusToRef={savedViewTriggerRef}
        onSubmit={handleSaveViewSubmit}
        onRequestClose={handleCloseSaveViewDialog}
      />
    </div>
  );
};
