import type { TaskPoints, TaskPriority, TaskType } from "@/lib/types/task";

export const UNASSIGNED_FILTER_VALUE = "unassigned" as const;
export const UNESTIMATED_FILTER_VALUE = "unestimated" as const;

export type TaskAssigneeFilterValue = string;

export type TaskPointsFilterValue =
  TaskPoints | typeof UNESTIMATED_FILTER_VALUE;

export type TaskFilters = {
  assignee: Array<TaskAssigneeFilterValue>;
  priority: Array<TaskPriority>;
  points: Array<TaskPointsFilterValue>;
  type: Array<TaskType>;
};

export type TaskFilterFieldKey = keyof TaskFilters;

export const TASK_FILTER_FIELD_ORDER: ReadonlyArray<TaskFilterFieldKey> = [
  "assignee",
  "priority",
  "points",
  "type",
];

export const EMPTY_TASK_FILTERS: TaskFilters = {
  assignee: [],
  priority: [],
  points: [],
  type: [],
};
