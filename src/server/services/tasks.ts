import "server-only";

import type { Task } from "@/lib/types/task";
import { listActiveTasksByTeamId } from "@/server/repositories/tasks";
import { findTeamById } from "@/server/repositories/teams";

export async function listTasks(teamId: string): Promise<Array<Task> | null> {
  const team = await findTeamById(teamId);
  if (!team) {
    return null;
  }

  return listActiveTasksByTeamId(team.id);
}
