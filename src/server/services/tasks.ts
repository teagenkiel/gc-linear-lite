import "server-only";

import type { CreateTaskInput } from "@/lib/schemas/task";
import { createTaskSchema, normalizeTaskDescription } from "@/lib/schemas/task";
import type { Task } from "@/lib/types/task";
import {
  createTaskRecord,
  listActiveTasksByTeamId,
} from "@/server/repositories/tasks";
import { findTeamById, isUserMemberOfTeam } from "@/server/repositories/teams";

export type TaskMutationResult =
  { ok: true; task: Task } | { ok: false; error: string };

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
    status: parsed.data.status,
    priority: parsed.data.priority,
    points: parsed.data.points,
    assigneeId: parsed.data.assigneeId,
    creatorId,
  });

  return { ok: true, task };
}
