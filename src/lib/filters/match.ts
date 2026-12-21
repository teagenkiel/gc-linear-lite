import { TASK_FILTER_FIELD_SPECS } from "@/lib/filters/specs";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import {
  TASK_FILTER_FIELD_ORDER,
  UNASSIGNED_FILTER_VALUE,
} from "@/lib/types/filter";
import type { Task, TaskAssignee } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

function matchesField<K extends TaskFilterFieldKey>(
  task: Task,
  filters: TaskFilters,
  key: K,
): boolean {
  const values = filters[key];
  if (values.length === 0) {
    return true;
  }

  return TASK_FILTER_FIELD_SPECS[key].matches(task, values);
}

export function matchesTaskFilters(task: Task, filters: TaskFilters): boolean {
  return TASK_FILTER_FIELD_ORDER.every((key) =>
    matchesField(task, filters, key),
  );
}

export function filterTeamTasks(
  tasks: ReadonlyArray<Task>,
  filters: TaskFilters,
): Array<Task> {
  return tasks.filter((task) => matchesTaskFilters(task, filters));
}

export function getVisibleInProgressMembers(
  members: ReadonlyArray<TeamMember>,
  filters: TaskFilters,
): Array<TeamMember> {
  if (filters.assignee.length === 0) {
    return Array.from(members);
  }

  const selectedIds = new Set(filters.assignee);
  return members.filter((member) => selectedIds.has(member.id));
}

export type FormerFilteredAssignee = {
  id: string;
  name: string;
};

export function getFormerFilteredAssignees(
  filters: TaskFilters,
  members: ReadonlyArray<TeamMember>,
  knownUsers: ReadonlyArray<TaskAssignee>,
  tasks: ReadonlyArray<Task>,
): Array<FormerFilteredAssignee> {
  const memberIds = new Set(members.map((member) => member.id));
  const nameByUserId = new Map<string, string>();

  for (const user of knownUsers) {
    nameByUserId.set(user.id, user.name);
  }

  for (const task of tasks) {
    if (task.assignee && !nameByUserId.has(task.assignee.id)) {
      nameByUserId.set(task.assignee.id, task.assignee.name);
    }
  }

  const formerAssignees: Array<FormerFilteredAssignee> = [];
  for (const assigneeId of filters.assignee) {
    if (assigneeId === UNASSIGNED_FILTER_VALUE || memberIds.has(assigneeId)) {
      continue;
    }

    const name = nameByUserId.get(assigneeId);
    if (!name) {
      continue;
    }

    formerAssignees.push({
      id: assigneeId,
      name,
    });
  }

  return formerAssignees.toSorted((a, b) => {
    const nameDiff = a.name.localeCompare(b.name);
    if (nameDiff !== 0) {
      return nameDiff;
    }
    return a.id.localeCompare(b.id);
  });
}
