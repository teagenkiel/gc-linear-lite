import type { Task } from "@/lib/types/task";
import {
  TASK_PRIORITY_LABELS,
  TASK_TYPE_LABELS,
  TaskPriority,
  TaskStatus,
} from "@/lib/types/task";

export const PRIORITY_CARD_CLASSES: Record<TaskPriority, string> = {
  [TaskPriority.Urgent]: "bg-priority-urgent-accent text-on-primary",
  [TaskPriority.High]: "bg-priority-high-accent text-on-surface",
  [TaskPriority.Medium]: "bg-priority-medium-accent text-on-surface",
  [TaskPriority.Low]: "bg-priority-low-accent text-on-primary",
  [TaskPriority.None]: "bg-priority-none-accent text-on-primary",
};

export const DONE_CARD_CLASSES = "bg-status-done-accent text-on-primary";

export const PRIORITY_EMOJIS: Record<TaskPriority, string | null> = {
  [TaskPriority.Urgent]: "🚨",
  [TaskPriority.High]: "🔥",
  [TaskPriority.Medium]: "🌊",
  [TaskPriority.Low]: "🧊",
  [TaskPriority.None]: null,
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

export const STATUS_ROW_SURFACE_CLASSES: Record<TaskStatus, string> = {
  [TaskStatus.Open]: "bg-status-open-surface",
  [TaskStatus.InProgress]: "bg-status-in-progress-surface",
  [TaskStatus.InReview]: "bg-status-in-review-surface",
  [TaskStatus.Verification]: "bg-status-verification-surface",
  [TaskStatus.Done]: "bg-status-done-surface",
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
