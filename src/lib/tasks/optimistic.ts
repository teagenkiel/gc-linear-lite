import type { Task } from "@/lib/types/task";

const OPTIMISTIC_TASK_ID_PREFIX = "optimistic-";

export function createOptimisticTaskId(): string {
  return `${OPTIMISTIC_TASK_ID_PREFIX}${crypto.randomUUID()}`;
}

export function isOptimisticTask(task: Pick<Task, "id">): boolean {
  return task.id.startsWith(OPTIMISTIC_TASK_ID_PREFIX);
}
