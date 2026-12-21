import { z } from "zod";

import { isTaskFiltersEmpty } from "@/lib/filters/specs";
import {
  taskAssigneeFilterValueSchema,
  taskPointsFilterValueSchema,
} from "@/lib/schemas/filter";
import { taskPrioritySchema, taskTypeSchema } from "@/lib/schemas/task";
import type { TaskFilters } from "@/lib/types/filter";

const rawFilterRecordSchema = z.record(z.string(), z.unknown());

export function filterValidItems<T>(
  raw: unknown,
  itemSchema: z.ZodType<T>,
): Array<T> {
  if (!Array.isArray(raw)) {
    return [];
  }

  const valid: Array<T> = [];
  for (const item of raw) {
    const parsed = itemSchema.safeParse(item);
    if (parsed.success) {
      valid.push(parsed.data);
    }
  }

  return valid;
}

export function parseStoredTaskFilters(raw: unknown): TaskFilters | null {
  const recordResult = rawFilterRecordSchema.safeParse(raw);
  if (!recordResult.success) {
    return null;
  }

  const record = recordResult.data;
  const filters: TaskFilters = {
    assignee: filterValidItems(record.assignee, taskAssigneeFilterValueSchema),
    priority: filterValidItems(record.priority, taskPrioritySchema),
    points: filterValidItems(record.points, taskPointsFilterValueSchema),
    type: filterValidItems(record.type, taskTypeSchema),
  };

  return isTaskFiltersEmpty(filters) ? null : filters;
}

export function deduplicateTaskFilters(filters: TaskFilters): TaskFilters {
  return {
    assignee: Array.from(new Set(filters.assignee)),
    priority: Array.from(new Set(filters.priority)),
    points: Array.from(new Set(filters.points)),
    type: Array.from(new Set(filters.type)),
  };
}
