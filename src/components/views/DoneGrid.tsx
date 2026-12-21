"use client";

import type React from "react";

import { TaskCard } from "@/components/views/TaskCard";
import { sortTasksForDone } from "@/lib/tasks/sort";
import type { Task } from "@/lib/types/task";

type DoneGridProps = {
  tasks: ReadonlyArray<Task>;
  tabStopTaskId: string | null;
  onCardFocus: (taskId: string) => void;
  emptyMessage?: string;
};

export const DoneGrid: React.FC<DoneGridProps> = ({
  tasks,
  tabStopTaskId,
  onCardFocus,
  emptyMessage = "No done tasks",
}) => {
  const orderedTasks = sortTasksForDone(tasks);

  return (
    <div
      data-grid-scroll-container="done"
      className="bg-status-done-surface p-md max-h-[calc(var(--spacing-task-card-size)*3+var(--spacing-sm)*2+var(--spacing-md)*2)] overflow-y-auto rounded-b-lg"
    >
      {orderedTasks.length === 0 ? (
        <div role="status" className="py-lg text-center">
          <p className="text-body-md text-text-secondary">{emptyMessage}</p>
        </div>
      ) : (
        <ul
          role="list"
          aria-label="Done tasks"
          className="gap-sm grid grid-cols-[repeat(auto-fill,var(--spacing-task-card-size))]"
        >
          {orderedTasks.map((task) => (
            <li key={task.id} className="flex">
              <TaskCard
                task={task}
                section="done"
                isTabStop={tabStopTaskId === task.id}
                showAssigneeAvatar
                onCardFocus={onCardFocus}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
