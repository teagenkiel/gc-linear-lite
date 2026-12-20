"use client";

import type React from "react";

import { UserAvatar } from "@/components/primitives/UserAvatar";
import {
  PRIORITY_CARD_CLASSES,
  getTaskCardAriaLabel,
} from "@/lib/tasks/presentation";
import type { Task } from "@/lib/types/task";
import { cn } from "@/lib/utils";

type TaskCardProps = {
  task: Task;
  showAssigneeAvatar?: boolean;
  selected?: boolean;
  onSelect?: (task: Task) => void;
  onHoverStart?: (task: Task) => void;
  onHoverEnd?: (task: Task) => void;
  onCardFocus?: (task: Task) => void;
  onCardBlur?: (task: Task) => void;
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  showAssigneeAvatar = false,
  selected = false,
  onSelect,
  onHoverStart,
  onHoverEnd,
  onCardFocus,
  onCardBlur,
}) => {
  const isOptimistic = task.id.startsWith("optimistic-");

  return (
    <button
      type="button"
      data-task-id={task.id}
      data-task-identifier={task.identifier}
      data-selected={selected ? "true" : undefined}
      aria-label={getTaskCardAriaLabel(task, {
        includeAssignee: showAssigneeAvatar,
      })}
      aria-pressed={onSelect ? selected : undefined}
      aria-disabled={isOptimistic || undefined}
      onClick={() => {
        if (!isOptimistic) {
          onSelect?.(task);
        }
      }}
      onMouseEnter={() => {
        if (!isOptimistic) {
          onHoverStart?.(task);
        }
      }}
      onMouseLeave={() => {
        if (!isOptimistic) {
          onHoverEnd?.(task);
        }
      }}
      onFocus={() => {
        if (!isOptimistic) {
          onCardFocus?.(task);
        }
      }}
      onBlur={() => {
        if (!isOptimistic) {
          onCardBlur?.(task);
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
        <span className="text-mono-sm text-text-secondary truncate font-mono">
          {task.identifier}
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
