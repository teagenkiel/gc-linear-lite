"use client";

import type React from "react";

import { Button } from "@/components/primitives/Button";
import { TaskTypeIcon } from "@/components/primitives/TaskTypeIcon";
import type { FilterOptionGroup } from "@/components/views/FilterMultiSelect";
import { FilterMultiSelect } from "@/components/views/FilterMultiSelect";
import {
  POINTS_FILTER_ORDER,
  PRIORITY_FILTER_ORDER,
  TYPE_FILTER_ORDER,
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
import type { TaskPriority, TaskType } from "@/lib/types/task";
import { TASK_PRIORITY_LABELS, TASK_TYPE_LABELS } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type TeamFilterBarProps = {
  filters: TaskFilters;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
  leadingSlot?: React.ReactNode;
  openFilterField: TaskFilterFieldKey | null;
  onOpenFilterFieldChange: (field: TaskFilterFieldKey | null) => void;
  onMenuCloseAutoFocus?: (event: Event) => void;
  onToggleFilter: <K extends TaskFilterFieldKey>(
    field: K,
    value: TaskFilters[K][number],
  ) => void;
  onClearFilters: () => void;
};

export const TeamFilterBar: React.FC<TeamFilterBarProps> = ({
  filters,
  members,
  currentUserId,
  leadingSlot,
  openFilterField,
  onOpenFilterFieldChange,
  onMenuCloseAutoFocus,
  onToggleFilter,
  onClearFilters,
}) => {
  const orderedMembers = sortTeamMembersForGrid(members, currentUserId);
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

  const typeGroups: Array<FilterOptionGroup<TaskType>> = [
    {
      id: "type",
      options: TYPE_FILTER_ORDER.map((taskType) => ({
        value: taskType,
        label: TASK_TYPE_LABELS[taskType],
        icon: <TaskTypeIcon type={taskType} className="h-3.5 w-3.5" />,
      })),
    },
  ];

  function getMenuProps(field: TaskFilterFieldKey) {
    return {
      open: openFilterField === field,
      onOpenChange: (nextOpen: boolean) =>
        onOpenFilterFieldChange(nextOpen ? field : null),
      onCloseAutoFocus: onMenuCloseAutoFocus,
    };
  }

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
        {...getMenuProps("assignee")}
        onToggle={(value) => onToggleFilter("assignee", value)}
      />

      <FilterMultiSelect
        label="Priority"
        selectedValues={filters.priority}
        groups={priorityGroups}
        {...getMenuProps("priority")}
        onToggle={(value) => onToggleFilter("priority", value)}
      />

      <FilterMultiSelect
        label="Points"
        selectedValues={filters.points}
        groups={pointsGroups}
        {...getMenuProps("points")}
        onToggle={(value) => onToggleFilter("points", value)}
      />

      <FilterMultiSelect
        label="Task Type"
        selectedValues={filters.type}
        groups={typeGroups}
        {...getMenuProps("type")}
        onToggle={(value) => onToggleFilter("type", value)}
      />

      {hasActiveFilters ? (
        <Button variant="ghost" size="sm" onClick={onClearFilters}>
          Clear
        </Button>
      ) : null}
    </div>
  );
};
