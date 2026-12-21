import { z } from "zod";

import {
  taskPointsSchema,
  taskPrioritySchema,
  taskTypeSchema,
} from "@/lib/schemas/task";
import { UNESTIMATED_FILTER_VALUE } from "@/lib/types/filter";

export const taskAssigneeFilterValueSchema = z.string().trim().min(1);

export const taskPointsFilterValueSchema = z.union([
  taskPointsSchema,
  z.literal(UNESTIMATED_FILTER_VALUE),
]);

export const taskFiltersSchema = z.object({
  assignee: z.array(taskAssigneeFilterValueSchema).default([]),
  priority: z.array(taskPrioritySchema).default([]),
  points: z.array(taskPointsFilterValueSchema).default([]),
  type: z.array(taskTypeSchema).default([]),
});
