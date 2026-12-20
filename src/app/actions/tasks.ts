"use server";

import type { CreateTaskInput } from "@/lib/schemas/task";
import { getCurrentUser } from "@/server/services/auth";
import type { TaskMutationResult } from "@/server/services/tasks";
import { createTask } from "@/server/services/tasks";

export async function createTaskAction(
  teamId: string,
  input: CreateTaskInput,
): Promise<TaskMutationResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false, error: "Sign in to create a task." };
  }

  return createTask(teamId, input, currentUser.id);
}
