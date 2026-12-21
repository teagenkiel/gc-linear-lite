import type { Task } from "@/lib/types/task";
import {
  TASK_PRIORITY_LABELS,
  TASK_TYPE_LABELS,
  TaskPriority,
  TaskStatus,
} from "@/lib/types/task";

export const PRIORITY_CARD_CLASSES: Record<TaskPriority, string> = {
  [TaskPriority.Urgent]:
    "bg-priority-urgent-surface border-l-priority-urgent-accent",
  [TaskPriority.High]: "bg-priority-high-surface border-l-priority-high-accent",
  [TaskPriority.Medium]:
    "bg-priority-medium-surface border-l-priority-medium-accent",
  [TaskPriority.Low]: "bg-priority-low-surface border-l-priority-low-accent",
  [TaskPriority.None]: "bg-priority-none-surface border-l-priority-none-accent",
};

export const PRIORITY_BADGE_CLASSES: Record<TaskPriority, string> = {
  [TaskPriority.Urgent]: "bg-priority-urgent-surface text-priority-urgent-ink",
  [TaskPriority.High]: "bg-priority-high-surface text-priority-high-ink",
  [TaskPriority.Medium]: "bg-priority-medium-surface text-priority-medium-ink",
  [TaskPriority.Low]: "bg-priority-low-surface text-priority-low-ink",
  [TaskPriority.None]: "bg-priority-none-surface text-priority-none-ink",
};

export const STATUS_CHIP_CLASSES: Record<TaskStatus, string> = {
  [TaskStatus.Open]: "bg-status-open-surface text-status-open-ink",
  [TaskStatus.InProgress]:
    "bg-status-in-progress-surface text-status-in-progress-ink",
  [TaskStatus.InReview]:
    "bg-status-in-review-surface text-status-in-review-ink",
  [TaskStatus.Verification]:
    "bg-status-verification-surface text-status-verification-ink",
  [TaskStatus.Done]: "bg-status-done-surface text-status-done-ink",
};

export const STATUS_ACCENT_DOT_CLASSES: Record<TaskStatus, string> = {
  [TaskStatus.Open]: "bg-status-open-accent",
  [TaskStatus.InProgress]: "bg-status-in-progress-accent",
  [TaskStatus.InReview]: "bg-status-in-review-accent",
  [TaskStatus.Verification]: "bg-status-verification-accent",
  [TaskStatus.Done]: "bg-status-done-accent",
};

export function getTaskCardAriaLabel(
  task: Task,
  options?: { includeAssignee?: boolean },
): string {
  const parts: Array<string> = [
    task.identifier,
    TASK_TYPE_LABELS[task.type],
    TASK_PRIORITY_LABELS[task.priority],
    task.title,
  ];

  if (task.points !== null) {
    parts.push(`${task.points} ${task.points === 1 ? "point" : "points"}`);
  } else {
    parts.push("Unestimated");
  }

  if (options?.includeAssignee && task.assignee) {
    parts.push(`assigned to ${task.assignee.name}`);
  }

  return parts.join(", ");
}
