"use client";

import type React from "react";

import { TaskTypeIcon } from "@/components/primitives/TaskTypeIcon";
import { UserAvatar } from "@/components/primitives/UserAvatar";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import { isOptimisticTask } from "@/lib/tasks/optimistic";
import {
  PRIORITY_CARD_CLASSES,
  getTaskCardAriaLabel,
} from "@/lib/tasks/presentation";
import type { Task } from "@/lib/types/task";
import { cn } from "@/lib/utils";

type TaskCardProps = {
  task: Task;
  showAssigneeAvatar?: boolean;
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  showAssigneeAvatar = false,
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
      data-task-id={task.id}
      data-task-identifier={task.identifier}
      data-selected={selected ? "true" : undefined}
      aria-label={getTaskCardAriaLabel(task, {
        includeAssignee: showAssigneeAvatar,
      })}
      aria-pressed={selected}
      aria-disabled={isOptimistic || undefined}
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
        "w-task-card-width border-border px-sm py-sm shadow-card hover:border-border-control gap-xs flex shrink-0 flex-col rounded-md border border-l-4 text-left transition-[border-color,background-color,box-shadow] duration-150 ease-out",
        PRIORITY_CARD_CLASSES[task.priority],
        selected &&
          "bg-accent-soft border-accent-ink ring-accent-ink hover:border-accent-ink ring-2",
        isOptimistic && "cursor-wait opacity-75",
      )}
    >
      <div className="gap-xs flex items-center justify-between">
        <span className="gap-xs flex min-w-0 items-center">
          <TaskTypeIcon type={task.type} className="h-3.5 w-3.5" />
          <span className="text-mono-sm text-text-secondary truncate font-mono">
            {task.identifier}
          </span>
        </span>

        <div className="gap-xs flex shrink-0 items-center">
          {task.points !== null ? (
            <span className="text-caption text-text-secondary font-mono tabular-nums">
              {task.points}
            </span>
          ) : null}

          {showAssigneeAvatar && task.assignee ? (
            <UserAvatar name={task.assignee.name} size="xs" />
          ) : null}
        </div>
      </div>

      <span className="text-body-md text-on-surface line-clamp-2 font-medium">
        {task.title}
      </span>
    </button>
  );
};
