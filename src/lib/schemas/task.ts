import { z } from "zod";

import type { Task } from "@/lib/types/task";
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

export const ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR =
  "Assign someone before starting work";

export function hasAssigneeForStartedStatus(
  status: TaskStatus,
  assigneeId: string | null,
): boolean {
  return status === TaskStatus.Open || assigneeId !== null;
}

const taskFieldsSchema = z.object({
  title: taskTitleSchema,
  description: taskDescriptionSchema,
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  points: taskPointsSchema.nullable(),
  assigneeId: taskAssigneeIdSchema,
});

export const createTaskSchema = taskFieldsSchema.superRefine((data, ctx) => {
  if (!hasAssigneeForStartedStatus(data.status, data.assigneeId)) {
    ctx.addIssue({
      code: "custom",
      path: ["assigneeId"],
      message: ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR,
    });
  }
});

export const updateTaskSchema = taskFieldsSchema.partial();

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskInputField = keyof CreateTaskInput;
export type TaskValidationErrors = Partial<Record<TaskInputField, string>>;

export const TASK_INPUT_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "points",
  "assigneeId",
] as const satisfies ReadonlyArray<TaskInputField>;

export function getTaskValidationErrors(
  error: z.ZodError<CreateTaskInput | UpdateTaskInput>,
): TaskValidationErrors | undefined {
  const flattened = z.flattenError(error).fieldErrors;
  const fieldErrors: TaskValidationErrors = {};

  for (const field of TASK_INPUT_FIELDS) {
    const firstMessage = flattened[field]?.[0];
    if (firstMessage) {
      fieldErrors[field] = firstMessage;
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined;
}

// Client form aliases — kept strictly for src/components/forms/ and client views.
export type TaskFormValues = CreateTaskInput;
export type TaskDirtyFieldMap = Partial<Record<keyof TaskFormValues, boolean>>;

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

export function taskToFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    points: task.points,
    assigneeId: task.assignee?.id ?? null,
  };
}

export function buildTaskUpdatePatch(
  values: TaskFormValues,
  dirtyFields: TaskDirtyFieldMap,
): UpdateTaskInput {
  const patch: UpdateTaskInput = {};

  if (dirtyFields.title) {
    patch.title = values.title.trim();
  }

  if (dirtyFields.description) {
    patch.description = normalizeTaskDescription(values.description);
  }

  if (dirtyFields.status) {
    patch.status = values.status;
  }

  if (dirtyFields.priority) {
    patch.priority = values.priority;
  }

  if (dirtyFields.points) {
    patch.points = values.points;
  }

  if (dirtyFields.assigneeId) {
    patch.assigneeId = values.assigneeId;
  }

  return patch;
}

export function applyTaskPatchToFormValues(
  base: TaskFormValues,
  patch: UpdateTaskInput,
): TaskFormValues {
  return {
    title: patch.title !== undefined ? patch.title : base.title,
    description:
      patch.description !== undefined ? patch.description : base.description,
    status: patch.status !== undefined ? patch.status : base.status,
    priority: patch.priority !== undefined ? patch.priority : base.priority,
    points: patch.points !== undefined ? patch.points : base.points,
    assigneeId:
      patch.assigneeId !== undefined ? patch.assigneeId : base.assigneeId,
  };
}
