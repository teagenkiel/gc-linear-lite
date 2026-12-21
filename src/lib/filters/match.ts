import { TASK_FILTER_FIELD_SPECS } from "@/lib/filters/specs";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import { TASK_FILTER_FIELD_ORDER } from "@/lib/types/filter";
import type { Task } from "@/lib/types/task";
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
