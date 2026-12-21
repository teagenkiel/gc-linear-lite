export const TaskStatus = {
  Open: "OPEN",
  InProgress: "IN_PROGRESS",
  InReview: "IN_REVIEW",
  Verification: "VERIFICATION",
  Done: "DONE",
} as const;

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export function isInFlightStatus(status: TaskStatus): boolean {
  return (
    status === TaskStatus.InProgress ||
    status === TaskStatus.InReview ||
    status === TaskStatus.Verification
  );
}

export const TaskPriority = {
  Urgent: "URGENT",
  High: "HIGH",
  Medium: "MEDIUM",
  Low: "LOW",
  None: "NONE",
} as const;

export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

export const TaskType = {
  Feature: "FEATURE",
  Bug: "BUG",
  Chore: "CHORE",
} as const;

export type TaskType = (typeof TaskType)[keyof typeof TaskType];

export const TaskPoints = {
  One: 1,
  Two: 2,
  Three: 3,
  Five: 5,
  Eight: 8,
} as const;

export type TaskPoints = (typeof TaskPoints)[keyof typeof TaskPoints];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.Open]: "Open",
  [TaskStatus.InProgress]: "In Progress",
  [TaskStatus.InReview]: "In Review",
  [TaskStatus.Verification]: "Verification",
  [TaskStatus.Done]: "Done",
};

export const NEXT_TASK_STATUS: Record<TaskStatus, TaskStatus | null> = {
  [TaskStatus.Open]: TaskStatus.InProgress,
  [TaskStatus.InProgress]: TaskStatus.InReview,
  [TaskStatus.InReview]: TaskStatus.Verification,
  [TaskStatus.Verification]: TaskStatus.Done,
  [TaskStatus.Done]: null,
};

export const TASK_FORWARD_ACTION_LABELS: Record<TaskStatus, string | null> = {
  [TaskStatus.Open]: "Start",
  [TaskStatus.InProgress]: "Send to review",
  [TaskStatus.InReview]: "Send to verification",
  [TaskStatus.Verification]: "Complete",
  [TaskStatus.Done]: null,
};

export function getNextTaskStatus(status: TaskStatus): TaskStatus | null {
  return NEXT_TASK_STATUS[status];
}

export function getForwardStatusActionLabel(status: TaskStatus): string | null {
  return TASK_FORWARD_ACTION_LABELS[status];
}

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.Urgent]: "Urgent",
  [TaskPriority.High]: "High",
  [TaskPriority.Medium]: "Medium",
  [TaskPriority.Low]: "Low",
  [TaskPriority.None]: "None",
};

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  [TaskType.Feature]: "Feature",
  [TaskType.Bug]: "Bug",
  [TaskType.Chore]: "Chore",
};

export type TaskAssignee = {
  id: string;
  name: string;
  avatarUrl: string | null;
};

export type Task = {
  id: string;
  teamId: string;
  number: number;
  identifier: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  points: TaskPoints | null;
  assignee: TaskAssignee | null;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};
