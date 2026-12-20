export const TASK_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = [
  "URGENT",
  "HIGH",
  "MEDIUM",
  "LOW",
  "NONE",
] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_POINTS = [1, 2, 3, 5, 8] as const;

export type TaskPoints = (typeof TASK_POINTS)[number];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  URGENT: "Urgent",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
  NONE: "None",
};

export type TaskAssignee = {
  id: string;
  name: string;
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
  points: TaskPoints | null;
  assignee: TaskAssignee | null;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};
