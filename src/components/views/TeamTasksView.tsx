"use client";

import { Plus } from "lucide-react";
import type React from "react";
import { useCallback, useRef, useState } from "react";

import { TaskDialog } from "@/components/forms/TaskDialog";
import type { TaskDirtyFields } from "@/components/forms/TaskForm";
import { Button } from "@/components/primitives/Button";
import { TaskList } from "@/components/views/TaskList";
import { useCreateTask } from "@/hooks/mutations/useCreateTask";
import { useUpdateTask } from "@/hooks/mutations/useUpdateTask";
import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import { useTaskQueryParam } from "@/hooks/useTaskQueryParam";
import type { TaskFormValues } from "@/lib/schemas/task";
import {
  DEFAULT_TASK_FORM_VALUES,
  buildTaskUpdatePatch,
  taskToFormValues,
} from "@/lib/schemas/task";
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
};

type EditRecoveryState = {
  taskIdentifier: string;
  sessionKey: number;
  initialDraft: TaskFormValues;
  serverError: string;
};

export const TeamTasksView: React.FC<TeamTasksViewProps> = ({
  team,
  members,
  currentUserId,
}) => {
  const newTaskButtonRef = useRef<HTMLButtonElement | null>(null);
  const isCreateInFlightRef = useRef(false);
  const lastEditedIdentifierRef = useRef<string | null>(null);
  const editSessionCounterRef = useRef(0);
  const [createDialog, setCreateDialog] = useState<CreateDialogState>({
    open: false,
    sessionKey: 0,
    serverError: null,
  });
  const [editSessionKey, setEditSessionKey] = useState(0);
  const [editRecovery, setEditRecovery] = useState<EditRecoveryState | null>(
    null,
  );

  const { data: tasks } = useTeamTasks(team.id);
  const { taskIdentifier, setTaskIdentifier } = useTaskQueryParam();

  const createTaskMutation = useCreateTask({
    teamId: team.id,
    teamKey: team.key,
    currentUserId,
    members,
  });

  const updateTaskMutation = useUpdateTask({
    teamId: team.id,
    members,
  });

  const isCreatePending = createTaskMutation.isPending;

  const normalizedParam = taskIdentifier?.toUpperCase() ?? null;
  const editingTask =
    normalizedParam && tasks
      ? (tasks.find(
          (task) => task.identifier.toUpperCase() === normalizedParam,
        ) ?? null)
      : null;

  const activeEditRecovery =
    editingTask &&
    editRecovery &&
    editRecovery.taskIdentifier.toUpperCase() ===
      editingTask.identifier.toUpperCase()
      ? editRecovery
      : null;

  function handleOpenCreateDialog(): void {
    if (isCreateInFlightRef.current || isCreatePending) {
      return;
    }

    setCreateDialog((prev) => ({
      open: true,
      sessionKey: prev.sessionKey + 1,
      serverError: null,
    }));
  }

  function handleCloseCreateDialog(): void {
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

    setCreateDialog((prev) => ({
      ...prev,
      open: false,
      initialDraft: undefined,
      serverError: null,
    }));

    createTaskMutation.mutate(values, {
      onError: (error) => {
        setCreateDialog((prev) => ({
          open: true,
          sessionKey: prev.sessionKey + 1,
          initialDraft: values,
          serverError:
            error instanceof Error ? error.message : "Could not create task.",
        }));
      },
      onSettled: () => {
        isCreateInFlightRef.current = false;
      },
    });
  }

  function handleSelectTask(task: Task): void {
    if (task.id.startsWith("optimistic-")) {
      return;
    }

    lastEditedIdentifierRef.current = task.identifier;
    editSessionCounterRef.current += 1;
    setEditRecovery(null);
    setEditSessionKey(editSessionCounterRef.current);
    setTaskIdentifier(task.identifier);
  }

  const handleCloseEditDialog = useCallback(() => {
    if (editingTask) {
      lastEditedIdentifierRef.current = editingTask.identifier;
    }
    setEditRecovery(null);
    setTaskIdentifier(null);
  }, [editingTask, setTaskIdentifier]);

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

    lastEditedIdentifierRef.current = targetTask.identifier;
    setEditRecovery(null);
    setTaskIdentifier(null);

    if (Object.keys(patch).length === 0) {
      return;
    }

    updateTaskMutation.mutate(
      { taskId: targetTask.id, patch },
      {
        onError: (error) => {
          editSessionCounterRef.current += 1;
          const nextKey = editSessionCounterRef.current;
          setEditSessionKey(nextKey);
          setEditRecovery({
            taskIdentifier: targetTask.identifier,
            sessionKey: nextKey,
            initialDraft: values,
            serverError:
              error instanceof Error ? error.message : "Could not save task.",
          });
          setTaskIdentifier(targetTask.identifier);
        },
      },
    );
  }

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

      <main className="px-lg py-xl sm:px-xl flex-1">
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
        defaultValues={
          editingTask ? taskToFormValues(editingTask) : DEFAULT_TASK_FORM_VALUES
        }
        initialDraft={activeEditRecovery?.initialDraft}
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
