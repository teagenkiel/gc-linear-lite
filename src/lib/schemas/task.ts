import { z } from "zod";

import { TaskPoints, TaskPriority, TaskStatus } from "@/lib/types/task";

export const taskTitleSchema = z
  .string()
  .trim()
  .min(1, "Title is required.")
  .max(200, "Title must be 200 characters or fewer.")
  .refine((value) => !/[\r\n]/.test(value), "Title must be a single line.");

export const taskDescriptionSchema = z.string().nullable();

export const taskStatusSchema = z.enum(TaskStatus);

export const taskPrioritySchema = z.enum(TaskPriority);

export const taskPointsSchema = z.union([
  z.literal(TaskPoints.One),
  z.literal(TaskPoints.Two),
  z.literal(TaskPoints.Three),
  z.literal(TaskPoints.Five),
  z.literal(TaskPoints.Eight),
]);

export const taskAssigneeIdSchema = z.string().min(1).nullable();

export const createTaskSchema = z.object({
  title: taskTitleSchema,
  description: taskDescriptionSchema,
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  points: taskPointsSchema.nullable(),
  assigneeId: taskAssigneeIdSchema,
});

export type TaskFormValues = z.infer<typeof createTaskSchema>;
export type CreateTaskInput = TaskFormValues;

export const DEFAULT_TASK_FORM_VALUES: TaskFormValues = {
  title: "",
  description: null,
  status: TaskStatus.Open,
  priority: TaskPriority.None,
  points: null,
  assigneeId: null,
};

export function normalizeTaskDescription(
  description: string | null,
): string | null {
  if (description === null) {
    return null;
  }

  return description.trim().length === 0 ? null : description;
}
