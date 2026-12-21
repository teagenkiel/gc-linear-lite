"use client";

import type React from "react";

import { TaskTypeIcon } from "@/components/primitives/TaskTypeIcon";
import { UserAvatar } from "@/components/primitives/UserAvatar";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import type { GridSection } from "@/lib/shortcuts/grid-navigation";
import { isOptimisticTask } from "@/lib/tasks/optimistic";
import {
  DONE_CARD_CLASSES,
  PRIORITY_CARD_CLASSES,
  getTaskCardAriaLabel,
} from "@/lib/tasks/presentation";
import type { Task } from "@/lib/types/task";
import { TaskStatus } from "@/lib/types/task";
import { cn } from "@/lib/utils";

type TaskCardProps = {
  task: Task;
  section: GridSection;
  isTabStop: boolean;
  showAssigneeAvatar?: boolean;
  onCardFocus?: (taskId: string) => void;
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  section,
  isTabStop,
  showAssigneeAvatar = false,
  onCardFocus,
}) => {
  const {
    selectedTaskId,
    selectTask,
    handleCardHoverStart,
    handleCardHoverEnd,
  } = useTaskQuickView();

  const isOptimistic = isOptimisticTask(task);
  const selected = !isOptimistic && selectedTaskId === task.id;

  return (
    <button
      type="button"
      tabIndex={!isOptimistic && isTabStop ? 0 : -1}
      data-task-id={task.id}
      data-task-identifier={task.identifier}
      data-grid-section={section}
      data-selected={selected ? "true" : undefined}
      aria-label={getTaskCardAriaLabel(task, {
        includeAssignee: showAssigneeAvatar,
      })}
      aria-pressed={selected}
      aria-disabled={isOptimistic || undefined}
      onFocus={() => {
        if (!isOptimistic) {
          onCardFocus?.(task.id);
        }
      }}
      onClick={() => {
        if (!isOptimistic) {
          selectTask(task.id);
        }
      }}
      onMouseEnter={() => {
        if (!isOptimistic) {
          handleCardHoverStart(task.id);
        }
      }}
      onMouseLeave={() => {
        if (!isOptimistic) {
          handleCardHoverEnd(task.id);
        }
      }}
      className={cn(
        "size-task-card-size px-sm py-md shadow-card gap-sm flex shrink-0 flex-col rounded-md text-left transition-[filter,box-shadow,opacity] duration-150 ease-out hover:brightness-95",
        task.status === TaskStatus.Done
          ? DONE_CARD_CLASSES
          : PRIORITY_CARD_CLASSES[task.priority],
        selected &&
          "ring-on-surface ring-offset-surface ring-2 ring-offset-2 focus-visible:outline-offset-4",
        isOptimistic && "cursor-wait opacity-75",
      )}
    >
      <div className="gap-xs flex w-full items-center justify-between">
        <span className="gap-xs flex min-w-0 items-center">
          <TaskTypeIcon type={task.type} className="h-3.5 w-3.5 text-current" />
          <span className="text-mono-sm truncate font-mono">
            {task.identifier}
          </span>
        </span>

        <div className="gap-xs flex shrink-0 items-center">
          {task.points !== null ? (
            <span className="text-caption inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/60 font-mono leading-none font-semibold tabular-nums">
              {task.points}
            </span>
          ) : null}

          {showAssigneeAvatar && task.assignee ? (
            <UserAvatar
              name={task.assignee.name}
              avatarUrl={task.assignee.avatarUrl}
              size="xs"
            />
          ) : null}
        </div>
      </div>

      <span className="text-body-md line-clamp-4 leading-snug font-medium">
        {task.title}
      </span>
    </button>
  );
};
