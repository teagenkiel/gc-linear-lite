"use server";

import type { CreateTaskInput, UpdateTaskInput } from "@/lib/schemas/task";
import type { TaskStatus } from "@/lib/types/task";
import { getCurrentUser } from "@/server/services/auth";
import type { TaskMutationResult } from "@/server/services/tasks";
import {
  advanceTaskStatus,
  createTask,
  updateTask,
} from "@/server/services/tasks";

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

export async function updateTaskAction(
  taskId: string,
  input: UpdateTaskInput,
): Promise<TaskMutationResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false, error: "Sign in to edit a task." };
  }

  return updateTask(taskId, input);
}

export async function advanceTaskStatusAction(
  taskId: string,
  fromStatus: TaskStatus,
): Promise<TaskMutationResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false, error: "Sign in to update a task." };
  }

  return advanceTaskStatus(taskId, fromStatus, currentUser.id);
}
