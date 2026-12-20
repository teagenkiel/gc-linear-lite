"use client";

import type React from "react";
import { Fragment } from "react";

import { UserAvatar } from "@/components/primitives/UserAvatar";
import { TaskCard } from "@/components/views/TaskCard";
import {
  STATUS_ACCENT_DOT_CLASSES,
  STATUS_CHIP_CLASSES,
} from "@/lib/tasks/presentation";
import { sortTasksForQueue, sortTeamMembersForGrid } from "@/lib/tasks/sort";
import type { Task } from "@/lib/types/task";
import { TASK_STATUS_LABELS, TaskStatus } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";
import { cn } from "@/lib/utils";

const IN_PROGRESS_STATUS_ROWS: ReadonlyArray<TaskStatus> = [
  TaskStatus.Verification,
  TaskStatus.InReview,
  TaskStatus.InProgress,
];

type InProgressGridProps = {
  tasks: ReadonlyArray<Task>;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
  selectedTaskId?: string | null;
  onSelectTask?: (task: Task) => void;
  onHoverStartTask?: (task: Task) => void;
  onHoverEndTask?: (task: Task) => void;
  onFocusTask?: (task: Task) => void;
  onBlurTask?: (task: Task) => void;
};

export const InProgressGrid: React.FC<InProgressGridProps> = ({
  tasks,
  members,
  currentUserId,
  selectedTaskId,
  onSelectTask,
  onHoverStartTask,
  onHoverEndTask,
  onFocusTask,
  onBlurTask,
}) => {
  if (members.length === 0) {
    return (
      <div role="status" className="py-lg text-center">
        <p className="text-body-md text-text-secondary">No members yet</p>
      </div>
    );
  }

  const orderedMembers = sortTeamMembersForGrid(members, currentUserId);

  const tasksByCell = new Map<string, Array<Task>>();
  for (const task of tasks) {
    if (!task.assignee) {
      continue;
    }

    const cellKey = `${task.assignee.id}:${task.status}`;
    const bucket = tasksByCell.get(cellKey);
    if (bucket) {
      bucket.push(task);
    } else {
      tasksByCell.set(cellKey, [task]);
    }
  }

  return (
    <div
      role="region"
      aria-label="In progress tasks by member and status"
      className="grid w-max"
      style={{
        gridTemplateColumns: `auto repeat(${orderedMembers.length}, auto)`,
      }}
    >
      {/* Top-left corner cell above status labels */}
      <div
        aria-hidden="true"
        className="border-border border-r border-b"
        style={{ gridColumn: 1, gridRow: 1 }}
      />

      {/* Status row labels stacked bottom-up: In Progress at bottom, Verification at top */}
      {IN_PROGRESS_STATUS_ROWS.map((status, rowIndex) => {
        const isLastRow = rowIndex === IN_PROGRESS_STATUS_ROWS.length - 1;

        return (
          <div
            key={status}
            className={cn(
              "border-border py-sm pr-md flex items-start border-r",
              !isLastRow && "border-b",
            )}
            style={{ gridColumn: 1, gridRow: rowIndex + 2 }}
          >
            <span
              className={cn(
                "gap-xs px-sm text-label-sm inline-flex items-center rounded-full py-0.5 whitespace-nowrap",
                STATUS_CHIP_CLASSES[status],
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  STATUS_ACCENT_DOT_CLASSES[status],
                )}
              />
              <span>{TASK_STATUS_LABELS[status]}</span>
            </span>
          </div>
        );
      })}

      {/* Member columns emitted column-by-column so native Tab order follows columns */}
      {orderedMembers.map((member, memberIndex) => {
        const gridColumn = memberIndex + 2;
        const isLastColumn = memberIndex === orderedMembers.length - 1;

        return (
          <Fragment key={member.id}>
            <div
              className={cn(
                "border-border gap-sm px-sm pb-sm flex items-center border-b whitespace-nowrap",
                !isLastColumn && "border-r",
              )}
              style={{ gridColumn, gridRow: 1 }}
            >
              <UserAvatar name={member.name} size="sm" />
              <span className="text-label-md text-on-surface">
                {member.name}
              </span>
            </div>

            {IN_PROGRESS_STATUS_ROWS.map((status, rowIndex) => {
              const isLastRow = rowIndex === IN_PROGRESS_STATUS_ROWS.length - 1;
              const cellTasks = sortTasksForQueue(
                tasksByCell.get(`${member.id}:${status}`) ?? [],
              );

              return (
                <div
                  key={`${member.id}:${status}`}
                  className={cn(
                    "border-border p-sm min-w-[calc(var(--spacing-task-card-width)+var(--spacing-lg))]",
                    !isLastRow && "border-b",
                    !isLastColumn && "border-r",
                  )}
                  style={{ gridColumn, gridRow: rowIndex + 2 }}
                >
                  {cellTasks.length > 0 ? (
                    <div className="gap-sm flex flex-nowrap items-stretch">
                      {cellTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          showAssigneeAvatar={false}
                          selected={selectedTaskId === task.id}
                          onSelect={onSelectTask}
                          onHoverStart={onHoverStartTask}
                          onHoverEnd={onHoverEndTask}
                          onCardFocus={onFocusTask}
                          onCardBlur={onBlurTask}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </Fragment>
        );
      })}
    </div>
  );
};
