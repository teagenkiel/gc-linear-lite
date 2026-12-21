"use client";

import type React from "react";

import { Button } from "@/components/primitives/Button";
import type { FilterOptionGroup } from "@/components/views/FilterMultiSelect";
import { FilterMultiSelect } from "@/components/views/FilterMultiSelect";
import { getFormerFilteredAssignees } from "@/lib/filters/match";
import {
  POINTS_FILTER_ORDER,
  PRIORITY_FILTER_ORDER,
  isTaskFiltersEmpty,
} from "@/lib/filters/specs";
import { sortTeamMembersForGrid } from "@/lib/tasks/sort";
import type {
  TaskAssigneeFilterValue,
  TaskFilterFieldKey,
  TaskFilters,
  TaskPointsFilterValue,
} from "@/lib/types/filter";
import {
  UNASSIGNED_FILTER_VALUE,
  UNESTIMATED_FILTER_VALUE,
} from "@/lib/types/filter";
import type { Task, TaskAssignee, TaskPriority } from "@/lib/types/task";
import { TASK_PRIORITY_LABELS } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type TeamFilterBarProps = {
  filters: TaskFilters;
  members: ReadonlyArray<TeamMember>;
  knownUsers: ReadonlyArray<TaskAssignee>;
  tasks: ReadonlyArray<Task>;
  currentUserId: string;
  leadingSlot?: React.ReactNode;
  onToggleFilter: <K extends TaskFilterFieldKey>(
    field: K,
    value: TaskFilters[K][number],
  ) => void;
  onClearFilters: () => void;
};

export const TeamFilterBar: React.FC<TeamFilterBarProps> = ({
  filters,
  members,
  knownUsers,
  tasks,
  currentUserId,
  leadingSlot,
  onToggleFilter,
  onClearFilters,
}) => {
  const orderedMembers = sortTeamMembersForGrid(members, currentUserId);
  const formerAssignees = getFormerFilteredAssignees(
    filters,
    members,
    knownUsers,
    tasks,
  );
  const hasActiveFilters = !isTaskFiltersEmpty(filters);

  const assigneeGroups: Array<FilterOptionGroup<TaskAssigneeFilterValue>> = [
    {
      id: "unassigned",
      options: [{ value: UNASSIGNED_FILTER_VALUE, label: "Unassigned" }],
    },
    {
      id: "members",
      options: orderedMembers.map((member) => ({
        value: member.id,
        label: member.name,
      })),
    },
  ];

  if (formerAssignees.length > 0) {
    assigneeGroups.push({
      id: "former-members",
      heading: "Former members",
      muted: true,
      options: formerAssignees.map((assignee) => ({
        value: assignee.id,
        label: assignee.name,
      })),
    });
  }

  const priorityGroups: Array<FilterOptionGroup<TaskPriority>> = [
    {
      id: "priority",
      options: PRIORITY_FILTER_ORDER.map((priority) => ({
        value: priority,
        label: TASK_PRIORITY_LABELS[priority],
      })),
    },
  ];

  const pointsGroups: Array<FilterOptionGroup<TaskPointsFilterValue>> = [
    {
      id: "points",
      options: POINTS_FILTER_ORDER.map((points) => ({
        value: points,
        label:
          points === UNESTIMATED_FILTER_VALUE ? "Unestimated" : String(points),
      })),
    },
  ];

  return (
    <div
      role="group"
      aria-label="Filter tasks"
      className="gap-sm flex flex-wrap items-center"
    >
      {leadingSlot ?? null}

      <FilterMultiSelect
        label="Assignee"
        selectedValues={filters.assignee}
        groups={assigneeGroups}
        onToggle={(value) => onToggleFilter("assignee", value)}
      />

      <FilterMultiSelect
        label="Priority"
        selectedValues={filters.priority}
        groups={priorityGroups}
        onToggle={(value) => onToggleFilter("priority", value)}
      />

      <FilterMultiSelect
        label="Points"
        selectedValues={filters.points}
        groups={pointsGroups}
        onToggle={(value) => onToggleFilter("points", value)}
      />

      {hasActiveFilters ? (
        <Button variant="ghost" size="sm" onClick={onClearFilters}>
          Clear
        </Button>
      ) : null}
    </div>
  );
};
