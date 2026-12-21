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
import { TaskPoints, TaskPriority } from "@/lib/types/task";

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

type FilterFieldSpec<K extends TaskFilterFieldKey> = {
  key: K;
  paramName: string;
  parseToken: (raw: string) => TaskFilters[K][number] | null;
  formatToken: (value: TaskFilters[K][number]) => string;
  canonicalize: (
    values: ReadonlyArray<TaskFilters[K][number]>,
  ) => TaskFilters[K];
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

function compareCodePoint(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

function canonicalizeOrdered<T>(
  values: ReadonlyArray<T>,
  order: ReadonlyArray<T>,
): Array<T> {
  const present = new Set(values);
  return order.filter((value) => present.has(value));
}

function canonicalizeAssignees(
  values: ReadonlyArray<TaskAssigneeFilterValue>,
): Array<TaskAssigneeFilterValue> {
  const unique = new Set<string>();
  for (const raw of values) {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
      continue;
    }
    unique.add(
      trimmed.toLowerCase() === UNASSIGNED_FILTER_VALUE
        ? UNASSIGNED_FILTER_VALUE
        : trimmed,
    );
  }

  return Array.from(unique).toSorted((a, b) => {
    if (a === UNASSIGNED_FILTER_VALUE && b !== UNASSIGNED_FILTER_VALUE) {
      return -1;
    }
    if (b === UNASSIGNED_FILTER_VALUE && a !== UNASSIGNED_FILTER_VALUE) {
      return 1;
    }
    return compareCodePoint(a, b);
  });
}

export const TASK_FILTER_FIELD_SPECS: {
  [K in TaskFilterFieldKey]: FilterFieldSpec<K>;
} = {
  assignee: {
    key: "assignee",
    paramName: "assignee",
    parseToken: (raw) => {
      const trimmed = raw.trim();
      if (trimmed.length === 0) {
        return null;
      }
      return trimmed.toLowerCase() === UNASSIGNED_FILTER_VALUE
        ? UNASSIGNED_FILTER_VALUE
        : trimmed;
    },
    formatToken: (value) => value,
    canonicalize: canonicalizeAssignees,
    matches: (task, values) => {
      if (task.assignee === null) {
        return values.includes(UNASSIGNED_FILTER_VALUE);
      }
      return values.includes(task.assignee.id);
    },
  },
  priority: {
    key: "priority",
    paramName: "priority",
    parseToken: (raw) => PRIORITY_LOOKUP.get(raw.trim().toLowerCase()) ?? null,
    formatToken: (value) => value.toLowerCase(),
    canonicalize: (values) =>
      canonicalizeOrdered(values, PRIORITY_FILTER_ORDER),
    matches: (task, values) => values.includes(task.priority),
  },
  points: {
    key: "points",
    paramName: "points",
    parseToken: (raw) => POINTS_LOOKUP.get(raw.trim().toLowerCase()) ?? null,
    formatToken: String,
    canonicalize: (values) => canonicalizeOrdered(values, POINTS_FILTER_ORDER),
    matches: (task, values) => {
      if (task.points === null) {
        return values.includes(UNESTIMATED_FILTER_VALUE);
      }
      return values.includes(task.points);
    },
  },
};

export function canonicalizeTaskFilters(filters: TaskFilters): TaskFilters {
  return {
    assignee: TASK_FILTER_FIELD_SPECS.assignee.canonicalize(filters.assignee),
    priority: TASK_FILTER_FIELD_SPECS.priority.canonicalize(filters.priority),
    points: TASK_FILTER_FIELD_SPECS.points.canonicalize(filters.points),
  };
}

export function isTaskFiltersEmpty(filters: TaskFilters): boolean {
  return TASK_FILTER_FIELD_ORDER.every((key) => filters[key].length === 0);
}

export function getCanonicalTaskFiltersKey(filters: TaskFilters): string {
  const canonical = canonicalizeTaskFilters(filters);
  const orderedEntries = TASK_FILTER_FIELD_ORDER.map((key) => [
    key,
    canonical[key],
  ]);
  return JSON.stringify(orderedEntries);
}

export function areTaskFiltersEqual(a: TaskFilters, b: TaskFilters): boolean {
  return getCanonicalTaskFiltersKey(a) === getCanonicalTaskFiltersKey(b);
}
