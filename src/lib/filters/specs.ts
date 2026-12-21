import type {
  TaskAssigneeFilterValue,
  TaskFilterFieldKey,
  TaskFilters,
  TaskPointsFilterValue,
} from "@/lib/types/filter";
import {
  TASK_FILTER_FIELD_ORDER,
  UNASSIGNED_FILTER_VALUE,
  UNESTIMATED_FILTER_VALUE,
} from "@/lib/types/filter";
import type { Task } from "@/lib/types/task";
import { TaskPoints, TaskPriority, TaskType } from "@/lib/types/task";

export const PRIORITY_FILTER_ORDER: ReadonlyArray<TaskPriority> = [
  TaskPriority.Urgent,
  TaskPriority.High,
  TaskPriority.Medium,
  TaskPriority.Low,
  TaskPriority.None,
];

export const POINTS_FILTER_ORDER: ReadonlyArray<TaskPointsFilterValue> = [
  UNESTIMATED_FILTER_VALUE,
  TaskPoints.One,
  TaskPoints.Two,
  TaskPoints.Three,
  TaskPoints.Five,
  TaskPoints.Eight,
];

export const TYPE_FILTER_ORDER: ReadonlyArray<TaskType> = [
  TaskType.Feature,
  TaskType.Bug,
  TaskType.Chore,
];

type FilterFieldSpec<K extends TaskFilterFieldKey> = {
  parseToken: (raw: string) => TaskFilters[K][number] | null;
  formatToken: (value: TaskFilters[K][number]) => string;
  matches: (
    task: Task,
    values: ReadonlyArray<TaskFilters[K][number]>,
  ) => boolean;
};

const PRIORITY_LOOKUP = new Map<string, TaskPriority>(
  PRIORITY_FILTER_ORDER.map((priority) => [priority.toLowerCase(), priority]),
);

const POINTS_LOOKUP = new Map<string, TaskPointsFilterValue>(
  POINTS_FILTER_ORDER.map((points) => [String(points).toLowerCase(), points]),
);

const TYPE_LOOKUP = new Map<string, TaskType>(
  TYPE_FILTER_ORDER.map((taskType) => [taskType.toLowerCase(), taskType]),
);

function parseAssigneeToken(raw: string): TaskAssigneeFilterValue | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return null;
  }

  return trimmed.toLowerCase() === UNASSIGNED_FILTER_VALUE
    ? UNASSIGNED_FILTER_VALUE
    : trimmed;
}

export const TASK_FILTER_FIELD_SPECS: {
  [K in TaskFilterFieldKey]: FilterFieldSpec<K>;
} = {
  assignee: {
    parseToken: parseAssigneeToken,
    formatToken: (value) => value,
    matches: (task, values) =>
      values.includes(task.assignee?.id ?? UNASSIGNED_FILTER_VALUE),
  },
  priority: {
    parseToken: (raw) => PRIORITY_LOOKUP.get(raw.trim().toLowerCase()) ?? null,
    formatToken: (value) => value.toLowerCase(),
    matches: (task, values) => values.includes(task.priority),
  },
  points: {
    parseToken: (raw) => POINTS_LOOKUP.get(raw.trim().toLowerCase()) ?? null,
    formatToken: String,
    matches: (task, values) =>
      values.includes(task.points ?? UNESTIMATED_FILTER_VALUE),
  },
  type: {
    parseToken: (raw) => TYPE_LOOKUP.get(raw.trim().toLowerCase()) ?? null,
    formatToken: (value) => value.toLowerCase(),
    matches: (task, values) => values.includes(task.type),
  },
};

export function filterValidAssignees(
  assignees: ReadonlyArray<TaskAssigneeFilterValue>,
  validAssigneeIds?: ReadonlySet<string>,
): Array<TaskAssigneeFilterValue> {
  if (!validAssigneeIds) {
    return Array.from(assignees);
  }

  return assignees.filter(
    (id) => id === UNASSIGNED_FILTER_VALUE || validAssigneeIds.has(id),
  );
}

export function deduplicateTaskFilters(filters: TaskFilters): TaskFilters {
  return {
    assignee: Array.from(new Set(filters.assignee)),
    priority: Array.from(new Set(filters.priority)),
    points: Array.from(new Set(filters.points)),
    type: Array.from(new Set(filters.type)),
  };
}

export function isTaskFiltersEmpty(filters: TaskFilters): boolean {
  return TASK_FILTER_FIELD_ORDER.every((key) => filters[key].length === 0);
}

function haveSameValues(
  a: ReadonlyArray<string | number>,
  b: ReadonlyArray<string | number>,
): boolean {
  const setA = new Set(a);
  const setB = new Set(b);

  if (setA.size !== setB.size) {
    return false;
  }

  for (const value of setA) {
    if (!setB.has(value)) {
      return false;
    }
  }

  return true;
}

export function areTaskFiltersEqual(a: TaskFilters, b: TaskFilters): boolean {
  return TASK_FILTER_FIELD_ORDER.every((key) => haveSameValues(a[key], b[key]));
}
