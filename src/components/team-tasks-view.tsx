"use client";

import { Plus } from "lucide-react";
import type React from "react";
import { useRef, useState } from "react";

import { Button } from "@/components/button";
import { TaskDialog } from "@/components/task-dialog";
import { TaskList } from "@/components/task-list";
import type { TaskFormValues } from "@/lib/schemas/task";
import { DEFAULT_TASK_FORM_VALUES } from "@/lib/schemas/task";
import { useCreateTask } from "@/lib/tasks/mutations";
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

export const TeamTasksView: React.FC<TeamTasksViewProps> = ({
  team,
  members,
  currentUserId,
}) => {
  const newTaskButtonRef = useRef<HTMLButtonElement | null>(null);
  const [createDialog, setCreateDialog] = useState<CreateDialogState>({
    open: false,
    sessionKey: 0,
    serverError: null,
  });

  const createTaskMutation = useCreateTask({
    teamId: team.id,
    teamKey: team.key,
    currentUserId,
    members,
  });

  function handleOpenCreateDialog(): void {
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
    });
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
          onClick={handleOpenCreateDialog}
        >
          <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>New task</span>
        </Button>
      </header>

      <main className="px-lg py-xl sm:px-xl flex-1">
        <TaskList teamId={team.id} />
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
    </div>
  );
};
