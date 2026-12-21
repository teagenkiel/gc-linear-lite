import type { Task } from "@/lib/types/task";
import { TaskPriority } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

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

export function compareTasksForDone(a: Task, b: Task): number {
  const updatedDiff = Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  if (updatedDiff !== 0) {
    return updatedDiff;
  }

  return b.number - a.number;
}

export function sortTasksForDone(tasks: ReadonlyArray<Task>): Array<Task> {
  return tasks.toSorted(compareTasksForDone);
}

export function sortTeamMembersForGrid(
  members: ReadonlyArray<TeamMember>,
  currentUserId: string,
): Array<TeamMember> {
  return members.toSorted((a, b) => {
    if (a.id === currentUserId && b.id !== currentUserId) {
      return -1;
    }
    if (b.id === currentUserId && a.id !== currentUserId) {
      return 1;
    }

    const nameDiff = a.name.localeCompare(b.name);
    if (nameDiff !== 0) {
      return nameDiff;
    }

    return a.id.localeCompare(b.id);
  });
}
