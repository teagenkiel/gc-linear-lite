import "server-only";

import type {
  CreateTaskInput,
  TaskFieldErrors,
  TaskFormValues,
  UpdateTaskInput,
} from "@/lib/schemas/task";
import {
  ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR,
  createTaskSchema,
  hasAssigneeForStartedStatus,
  normalizeTaskDescription,
  updateTaskSchema,
} from "@/lib/schemas/task";
import type { Task, TaskStatus } from "@/lib/types/task";
import type { UpdateTaskRecordInput } from "@/server/repositories/tasks";
import {
  createTaskRecord,
  findActiveTaskById,
  listActiveTasksByTeamId,
  updateTaskRecord,
} from "@/server/repositories/tasks";
import { findTeamById, isUserMemberOfTeam } from "@/server/repositories/teams";

export type TaskMutationResult =
  | { ok: true; task: Task }
  | { ok: false; error: string; fieldErrors?: TaskFieldErrors };

const TASK_FORM_FIELDS = new Set<string>([
  "title",
  "description",
  "status",
  "priority",
  "points",
  "assigneeId",
]);

function isTaskFormField(value: unknown): value is keyof TaskFormValues {
  return typeof value === "string" && TASK_FORM_FIELDS.has(value);
}

function extractTaskFieldErrors(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): TaskFieldErrors | undefined {
  const fieldErrors: TaskFieldErrors = {};

  for (const issue of issues) {
    const field = issue.path[0];
    if (isTaskFormField(field) && !(field in fieldErrors)) {
      fieldErrors[field] = issue.message;
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined;
}

export function validateTaskAssigneeRule(
  status: TaskStatus,
  assigneeId: string | null,
): { ok: true } | { ok: false; error: string; fieldErrors: TaskFieldErrors } {
  if (!hasAssigneeForStartedStatus(status, assigneeId)) {
    return {
      ok: false,
      error: ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR,
      fieldErrors: {
        assigneeId: ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR,
      },
    };
  }

  return { ok: true };
}

export async function listTasks(teamId: string): Promise<Array<Task> | null> {
  const team = await findTeamById(teamId);
  if (!team) {
    return null;
  }

  return listActiveTasksByTeamId(team.id);
}

export async function createTask(
  teamId: string,
  input: CreateTaskInput,
  creatorId: string,
): Promise<TaskMutationResult> {
  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the task details.",
      fieldErrors: extractTaskFieldErrors(parsed.error.issues),
    };
  }

  const assigneeRule = validateTaskAssigneeRule(
    parsed.data.status,
    parsed.data.assigneeId,
  );
  if (!assigneeRule.ok) {
    return assigneeRule;
  }

  const team = await findTeamById(teamId);
  if (!team) {
    return { ok: false, error: "Team not found." };
  }

  if (parsed.data.assigneeId !== null) {
    const isMember = await isUserMemberOfTeam(team.id, parsed.data.assigneeId);
    if (!isMember) {
      return {
        ok: false,
        error: "Assignee must be a member of this team.",
        fieldErrors: {
          assigneeId: "Assignee must be a member of this team.",
        },
      };
    }
  }

  const task = await createTaskRecord({
    teamId: team.id,
    title: parsed.data.title,
    description: normalizeTaskDescription(parsed.data.description),
    status: parsed.data.status,
    priority: parsed.data.priority,
    points: parsed.data.points,
    assigneeId: parsed.data.assigneeId,
    creatorId,
  });

  return { ok: true, task };
}

export async function updateTask(
  taskId: string,
  input: UpdateTaskInput,
): Promise<TaskMutationResult> {
  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the task details.",
      fieldErrors: extractTaskFieldErrors(parsed.error.issues),
    };
  }

  const existingTask = await findActiveTaskById(taskId);
  if (!existingTask) {
    return { ok: false, error: "Task not found." };
  }

  const nextStatus = parsed.data.status ?? existingTask.status;
  const nextAssigneeId =
    parsed.data.assigneeId !== undefined
      ? parsed.data.assigneeId
      : (existingTask.assignee?.id ?? null);

  const assigneeRule = validateTaskAssigneeRule(nextStatus, nextAssigneeId);
  if (!assigneeRule.ok) {
    return assigneeRule;
  }

  const patch: UpdateTaskRecordInput = {};

  if (parsed.data.title !== undefined) {
    patch.title = parsed.data.title;
  }

  if (parsed.data.description !== undefined) {
    patch.description = normalizeTaskDescription(parsed.data.description);
  }

  if (parsed.data.status !== undefined) {
    patch.status = parsed.data.status;
  }

  if (parsed.data.priority !== undefined) {
    patch.priority = parsed.data.priority;
  }

  if (parsed.data.points !== undefined) {
    patch.points = parsed.data.points;
  }

  if (parsed.data.assigneeId !== undefined) {
    const storedAssigneeId = existingTask.assignee?.id ?? null;

    if (
      parsed.data.assigneeId !== null &&
      parsed.data.assigneeId !== storedAssigneeId
    ) {
      const isMember = await isUserMemberOfTeam(
        existingTask.teamId,
        parsed.data.assigneeId,
      );
      if (!isMember) {
        return {
          ok: false,
          error: "Assignee must be a member of this team.",
          fieldErrors: {
            assigneeId: "Assignee must be a member of this team.",
          },
        };
      }
    }

    patch.assigneeId = parsed.data.assigneeId;
  }

  if (Object.keys(patch).length === 0) {
    return { ok: true, task: existingTask };
  }

  const task = await updateTaskRecord(existingTask.id, patch);
  return { ok: true, task };
}
