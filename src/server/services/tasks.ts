import "server-only";

import type { CreateTaskInput, UpdateTaskInput } from "@/lib/schemas/task";
import {
  ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR,
  advanceTaskStatusSchema,
  createTaskSchema,
  hasAssigneeForStartedStatus,
  normalizeTaskDescription,
  updateTaskSchema,
} from "@/lib/schemas/task";
import { getForwardTransition } from "@/lib/tasks/transitions";
import type { Task } from "@/lib/types/task";
import { TaskStatus } from "@/lib/types/task";
import type { UpdateTaskRecordInput } from "@/server/repositories/tasks";
import {
  advanceTaskStatusRecord,
  createTaskRecord,
  findActiveTaskById,
  listActiveTasksByTeamId,
  updateTaskRecord,
} from "@/server/repositories/tasks";
import { findTeamById, isUserMemberOfTeam } from "@/server/repositories/teams";

export type TaskMutationResult =
  { ok: true; task: Task } | { ok: false; error: string };

export function validateTaskAssigneeRule(
  status: TaskStatus,
  assigneeId: string | null,
): { ok: true } | { ok: false; error: string } {
  if (!hasAssigneeForStartedStatus(status, assigneeId)) {
    return {
      ok: false,
      error: ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR,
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
    };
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
      };
    }
  }

  const task = await createTaskRecord({
    teamId: team.id,
    title: parsed.data.title,
    description: normalizeTaskDescription(parsed.data.description),
    status: TaskStatus.Open,
    priority: parsed.data.priority,
    type: parsed.data.type,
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
    };
  }

  const existingTask = await findActiveTaskById(taskId);
  if (!existingTask) {
    return { ok: false, error: "Task not found." };
  }

  if (existingTask.status === TaskStatus.Done) {
    return { ok: false, error: "Done tasks cannot be edited." };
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

  if (parsed.data.type !== undefined) {
    patch.type = parsed.data.type;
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

export async function advanceTaskStatus(
  taskId: string,
  fromStatus: TaskStatus,
  actorUserId: string,
): Promise<TaskMutationResult> {
  const parsed = advanceTaskStatusSchema.safeParse({ taskId, fromStatus });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the task details.",
    };
  }

  const existingTask = await findActiveTaskById(parsed.data.taskId);
  if (!existingTask) {
    return { ok: false, error: "Task not found." };
  }

  if (existingTask.status !== parsed.data.fromStatus) {
    return { ok: false, error: "This task changed, refresh" };
  }

  const needsMembershipCheck =
    existingTask.status === TaskStatus.Open && existingTask.assignee === null;
  const actorIsMember = needsMembershipCheck
    ? await isUserMemberOfTeam(existingTask.teamId, actorUserId)
    : false;

  const transition = getForwardTransition(existingTask, {
    actorId: actorUserId,
    actorIsMember,
  });

  if (!transition.ok) {
    if (transition.reason === "already_done") {
      return { ok: false, error: "Task is already Done." };
    }

    return { ok: false, error: ASSIGNEE_REQUIRED_FOR_STARTED_TASK_ERROR };
  }

  const assigneeRule = validateTaskAssigneeRule(
    transition.nextStatus,
    transition.nextAssigneeId,
  );
  if (!assigneeRule.ok) {
    return assigneeRule;
  }

  const patch = transition.assignsActor
    ? { status: transition.nextStatus, assigneeId: transition.nextAssigneeId }
    : { status: transition.nextStatus };

  const task = await advanceTaskStatusRecord(
    existingTask.id,
    parsed.data.fromStatus,
    patch,
  );

  if (!task) {
    return { ok: false, error: "This task changed, refresh" };
  }

  return { ok: true, task };
}
