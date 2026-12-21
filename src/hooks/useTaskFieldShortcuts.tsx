"use client";

import { useCallback, useEffect, useRef } from "react";

import { PickerList } from "@/components/primitives/PickerList";
import type { UpdateTaskVariables } from "@/hooks/mutations/useUpdateTask";
import { useUpdateTask } from "@/hooks/mutations/useUpdateTask";
import { useDialog } from "@/hooks/useDialog";
import { useShortcut } from "@/hooks/useShortcut";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import type { UpdateTaskInput } from "@/lib/schemas/task";
import type { TaskFieldMenuKind } from "@/lib/shortcuts/task-field-picker";
import {
  buildTaskFieldPickerConfig,
  resolveTaskFieldPatch,
} from "@/lib/shortcuts/task-field-picker";
import { ShortcutGroup } from "@/lib/types/shortcut";
import type { Task } from "@/lib/types/task";
import { TaskStatus } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type PendingQuickActionError = {
  taskId: string;
  message: string;
  rollbackStatus: TaskStatus;
};

type UseTaskFieldShortcutsOptions = {
  teamId: string;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
  renderedSelectableTasks: ReadonlyArray<Task>;
};

export function useTaskFieldShortcuts({
  teamId,
  members,
  currentUserId,
  renderedSelectableTasks,
}: UseTaskFieldShortcutsOptions): void {
  const pendingErrorRef = useRef<PendingQuickActionError | null>(null);
  const { openDialog, activeDialogKey, isDialogOpenRef } = useDialog();
  const {
    selectedTaskId,
    activeTaskId,
    pinTask,
    clearSelection,
    setQuickViewNotice,
    clearQuickViewNotice,
    notifyTaskMoved,
  } = useTaskQuickView();

  const isCurrentUserMember = members.some(
    (member) => member.id === currentUserId,
  );

  const showQuickActionError = useCallback(
    (entry: PendingQuickActionError) => {
      pinTask(entry.taskId);
      setQuickViewNotice({
        taskId: entry.taskId,
        tone: "error",
        message: entry.message,
      });
      notifyTaskMoved({
        taskId: entry.taskId,
        toStatus: entry.rollbackStatus,
      });
    },
    [pinTask, setQuickViewNotice, notifyTaskMoved],
  );

  // If a background save failed while another dialog/menu was open, surface it once closed.
  useEffect(() => {
    if (activeDialogKey !== null || !pendingErrorRef.current) {
      return;
    }

    const pending = pendingErrorRef.current;
    pendingErrorRef.current = null;
    showQuickActionError(pending);
  }, [activeDialogKey, showQuickActionError]);

  const handleQuickUpdateError = useCallback(
    (
      mutationError: Error,
      variables: UpdateTaskVariables,
      previousTask?: Task,
    ) => {
      const entry: PendingQuickActionError = {
        taskId: variables.taskId,
        message: mutationError.message || "Could not save task.",
        rollbackStatus: previousTask?.status ?? TaskStatus.Open,
      };

      if (isDialogOpenRef.current) {
        pendingErrorRef.current = entry;
        return;
      }

      showQuickActionError(entry);
    },
    [isDialogOpenRef, showQuickActionError],
  );

  const updateTaskMutation = useUpdateTask({
    teamId,
    members,
    onUpdateError: handleQuickUpdateError,
  });

  function resolveCurrentTask(): Task | null {
    if (!activeTaskId) {
      return null;
    }

    const currentTask = renderedSelectableTasks.find(
      (task) => task.id === activeTaskId,
    );
    if (!currentTask) {
      return null;
    }

    if (selectedTaskId !== currentTask.id) {
      pinTask(currentTask.id);
    }

    clearQuickViewNotice();
    return currentTask;
  }

  function applyFieldPatch(targetTask: Task, patch: UpdateTaskInput): void {
    clearQuickViewNotice();

    updateTaskMutation.mutate({
      taskId: targetTask.id,
      taskIdentifier: targetTask.identifier,
      patch,
    });

    const nextStatus = patch.status ?? targetTask.status;
    if (nextStatus === TaskStatus.Done) {
      clearSelection();
      return;
    }

    notifyTaskMoved({
      taskId: targetTask.id,
      fromStatus: targetTask.status,
      toStatus: nextStatus,
    });
  }

  function openFieldMenu(field: TaskFieldMenuKind, event: KeyboardEvent): void {
    const targetTask = resolveCurrentTask();
    if (!targetTask) {
      return;
    }

    event.preventDefault();
    const config = buildTaskFieldPickerConfig(
      field,
      targetTask,
      members,
      currentUserId,
      isCurrentUserMember,
    );

    let movedToDone = false;

    openDialog({
      key: `task-field:${field}:${targetTask.id}`,
      title: config.title,
      size: "md",
      contentClassName: "p-lg gap-md",
      titleClassName: "text-title-sm",
      getReturnFocusElement: () => {
        if (movedToDone) {
          return null;
        }
        const selector = `button[data-task-id="${CSS.escape(targetTask.id)}"]`;
        return document.querySelector<HTMLButtonElement>(selector);
      },
      content: (
        <PickerList
          options={config.options}
          initialHighlightedId={config.initialHighlightedId}
          listLabel={config.title}
          onSelect={(optionId) => {
            const patch = resolveTaskFieldPatch(
              field,
              targetTask,
              optionId,
              currentUserId,
              isCurrentUserMember,
            );
            if (!patch) {
              return;
            }
            if (patch.status === TaskStatus.Done) {
              movedToDone = true;
            }
            applyFieldPatch(targetTask, patch);
          }}
        />
      ),
    });
  }

  function handleAssignToMe(event: KeyboardEvent): void {
    const targetTask = resolveCurrentTask();
    if (!targetTask) {
      return;
    }

    event.preventDefault();

    if (!isCurrentUserMember) {
      setQuickViewNotice({
        taskId: targetTask.id,
        tone: "info",
        message: "Only team Members can be assigned tasks.",
      });
      return;
    }

    if (targetTask.assignee?.id === currentUserId) {
      return;
    }

    applyFieldPatch(targetTask, { assigneeId: currentUserId });
  }

  useShortcut({
    id: "task-status",
    keys: ["s"],
    label: "Set Status",
    group: ShortcutGroup.ChangeTask,
    order: 20,
    handler: (event) => openFieldMenu("status", event),
  });

  useShortcut({
    id: "task-priority",
    keys: ["p"],
    label: "Set Priority",
    group: ShortcutGroup.ChangeTask,
    order: 30,
    handler: (event) => openFieldMenu("priority", event),
  });

  useShortcut({
    id: "task-points",
    keys: ["Shift+P"],
    displayKeys: ["⇧P"],
    label: "Set Points",
    group: ShortcutGroup.ChangeTask,
    order: 40,
    handler: (event) => openFieldMenu("points", event),
  });

  useShortcut({
    id: "task-assignee",
    keys: ["a"],
    label: "Set Assignee",
    group: ShortcutGroup.ChangeTask,
    order: 50,
    handler: (event) => openFieldMenu("assignee", event),
  });

  useShortcut({
    id: "task-type",
    keys: ["t"],
    label: "Set Task Type",
    group: ShortcutGroup.ChangeTask,
    order: 60,
    handler: (event) => openFieldMenu("type", event),
  });

  useShortcut({
    id: "task-assign-me",
    keys: ["i"],
    label: "Assign to me",
    group: ShortcutGroup.ChangeTask,
    order: 70,
    handler: handleAssignToMe,
  });
}
