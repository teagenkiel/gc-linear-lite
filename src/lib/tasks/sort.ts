import type { Task } from "@/lib/types/task";
import { TaskPriority } from "@/lib/types/task";

const PRIORITY_SORT_RANK: Record<TaskPriority, number> = {
  [TaskPriority.Urgent]: 0,
  [TaskPriority.High]: 1,
  [TaskPriority.Medium]: 2,
  [TaskPriority.Low]: 3,
  [TaskPriority.None]: 4,
};

const UNESTIMATED_POINTS_RANK = 99;

function getPointsSortRank(points: Task["points"]): number {
  return points === null ? UNESTIMATED_POINTS_RANK : points;
}

export function compareTasksForQueue(a: Task, b: Task): number {
  const priorityDiff =
    PRIORITY_SORT_RANK[a.priority] - PRIORITY_SORT_RANK[b.priority];
  if (priorityDiff !== 0) {
    return priorityDiff;
  }

  const pointsDiff = getPointsSortRank(a.points) - getPointsSortRank(b.points);
  if (pointsDiff !== 0) {
    return pointsDiff;
  }

  return a.number - b.number;
}

export function sortTasksForQueue(tasks: ReadonlyArray<Task>): Array<Task> {
  return tasks.toSorted(compareTasksForQueue);
}
