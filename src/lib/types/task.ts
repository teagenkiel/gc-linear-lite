export const TaskStatus = {
  Open: "OPEN",
  InProgress: "IN_PROGRESS",
  InReview: "IN_REVIEW",
  Verification: "VERIFICATION",
  Done: "DONE",
} as const;

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export const TaskPriority = {
  Urgent: "URGENT",
  High: "HIGH",
  Medium: "MEDIUM",
  Low: "LOW",
  None: "NONE",
} as const;

export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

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

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.Urgent]: "Urgent",
  [TaskPriority.High]: "High",
  [TaskPriority.Medium]: "Medium",
  [TaskPriority.Low]: "Low",
  [TaskPriority.None]: "None",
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
