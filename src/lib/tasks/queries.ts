import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { taskKeys } from "@/lib/tasks/query-keys";
import type { Task } from "@/lib/types/task";
import { TASK_POINTS, TASK_PRIORITIES, TASK_STATUSES } from "@/lib/types/task";

const taskPointsSchema = z.union([
  z.literal(TASK_POINTS[0]),
  z.literal(TASK_POINTS[1]),
  z.literal(TASK_POINTS[2]),
  z.literal(TASK_POINTS[3]),
  z.literal(TASK_POINTS[4]),
]);

const taskSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  number: z.number().int(),
  identifier: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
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

const errorResponseSchema = z.object({
  error: z.string().optional(),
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
      const parsed = errorResponseSchema.safeParse(await response.json());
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

export function useTeamTasks(teamId: string) {
  return useQuery({
    queryKey: taskKeys.list(teamId),
    queryFn: () => fetchTeamTasks(teamId),
  });
}
