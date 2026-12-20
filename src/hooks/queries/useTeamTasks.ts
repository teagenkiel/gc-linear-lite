import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { apiErrorResponseSchema } from "@/lib/schemas/api";
import { taskKeys } from "@/lib/tasks/query-keys";
import type { Task } from "@/lib/types/task";
import { TaskPoints, TaskPriority, TaskStatus } from "@/lib/types/task";

const taskPointsSchema = z.union([
  z.literal(TaskPoints.One),
  z.literal(TaskPoints.Two),
  z.literal(TaskPoints.Three),
  z.literal(TaskPoints.Five),
  z.literal(TaskPoints.Eight),
]);

const taskSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  number: z.number().int(),
  identifier: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  status: z.enum(TaskStatus),
  priority: z.enum(TaskPriority),
  points: taskPointsSchema.nullable(),
  assignee: z
    .object({
      id: z.string(),
      name: z.string(),
    })
    .nullable(),
  creatorId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const listTasksResponseSchema = z.object({
  tasks: z.array(taskSchema),
});

async function fetchTeamTasks(teamId: string): Promise<Array<Task>> {
  const response = await fetch(
    `/api/teams/${encodeURIComponent(teamId)}/tasks`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    let message = "Failed to load tasks.";
    try {
      const parsed = apiErrorResponseSchema.safeParse(await response.json());
      if (parsed.success && parsed.data.error) {
        message = parsed.data.error;
      }
    } catch {
      // Fall back to default message when response is not JSON.
    }
    throw new Error(message);
  }

  const parsed = listTasksResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error("Received an unexpected task list response.");
  }

  return parsed.data.tasks;
}

export function useTeamTasks(teamId: string | null) {
  return useQuery({
    queryKey: taskKeys.list(teamId ?? "__none__"),
    queryFn: () => {
      if (!teamId) {
        return Promise.resolve([]);
      }
      return fetchTeamTasks(teamId);
    },
    enabled: Boolean(teamId),
  });
}
