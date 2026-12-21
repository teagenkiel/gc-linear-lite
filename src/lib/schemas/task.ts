import { z } from "zod";

import type { Task } from "@/lib/types/task";
import {
  TaskPoints,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "@/lib/types/task";

export const taskTitleSchema = z
  .string()
  .trim()
  .min(1, "Title is required.")
  .max(200, "Title must be 200 characters or fewer.")
  .refine((value) => !/[\r\n]/.test(value), "Title must be a single line.");

export const taskDescriptionSchema = z.string().nullable();

export const taskStatusSchema = z.enum(TaskStatus);

export const taskPrioritySchema = z.enum(TaskPriority);

export const taskTypeSchema = z.enum(TaskType);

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

const baseTaskFieldsSchema = z.object({
  title: taskTitleSchema,
  description: taskDescriptionSchema,
  priority: taskPrioritySchema,
  type: taskTypeSchema,
  points: taskPointsSchema.nullable(),
  assigneeId: taskAssigneeIdSchema,
});

export const createTaskSchema = baseTaskFieldsSchema.extend({
  type: taskTypeSchema.default(TaskType.Feature),
});

const taskFieldsSchema = baseTaskFieldsSchema.extend({
  status: taskStatusSchema,
});

export const updateTaskSchema = taskFieldsSchema.partial();

export const advanceTaskStatusSchema = z.object({
  taskId: z.string().min(1),
  fromStatus: taskStatusSchema,
});

export type CreateTaskInput = z.input<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type AdvanceTaskStatusInput = z.infer<typeof advanceTaskStatusSchema>;

// Client form schema & aliases — kept strictly for src/components/forms/ and client views.
export const taskFormSchema = taskFieldsSchema.superRefine((data, ctx) => {
  if (!hasAssigneeForStartedStatus(data.status, data.assigneeId)) {
    ctx.addIssue({
      code: "custom",
      path: ["assigneeId"],
      message: ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR,
    });
  }
});

export type TaskFormValues = z.infer<typeof taskFieldsSchema>;
export type TaskDirtyFieldMap = Partial<Record<keyof TaskFormValues, boolean>>;

export function toCreateTaskInput(values: TaskFormValues): CreateTaskInput {
  return {
    title: values.title,
    description: values.description,
    priority: values.priority,
    type: values.type,
    points: values.points,
    assigneeId: values.assigneeId,
  };
}

export const DEFAULT_TASK_FORM_VALUES: TaskFormValues = {
  title: "",
  description: null,
  status: TaskStatus.Open,
  priority: TaskPriority.None,
  type: TaskType.Feature,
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
    type: task.type,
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

  if (dirtyFields.type) {
    patch.type = values.type;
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
    type: patch.type !== undefined ? patch.type : base.type,
    points: patch.points !== undefined ? patch.points : base.points,
    assigneeId:
      patch.assigneeId !== undefined ? patch.assigneeId : base.assigneeId,
  };
}
