"use client";

import type React from "react";

import { TaskCard } from "@/components/views/TaskCard";
import { sortTasksForQueue } from "@/lib/tasks/sort";
import type { Task } from "@/lib/types/task";

type BacklogGridProps = {
  tasks: ReadonlyArray<Task>;
  tabStopTaskId: string | null;
  onCardFocus: (taskId: string) => void;
  emptyMessage?: string;
};

export const BacklogGrid: React.FC<BacklogGridProps> = ({
  tasks,
  tabStopTaskId,
  onCardFocus,
  emptyMessage = "No open tasks",
}) => {
  const orderedTasks = sortTasksForQueue(tasks);

  if (orderedTasks.length === 0) {
    return (
      <div role="status" className="py-lg text-center">
        <p className="text-body-md text-text-secondary">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul
      role="list"
      aria-label="Backlog tasks"
      className="gap-sm grid grid-cols-[repeat(auto-fill,var(--spacing-task-card-size))]"
    >
      {orderedTasks.map((task) => (
        <li key={task.id} className="flex">
          <TaskCard
            task={task}
            section="backlog"
            isTabStop={tabStopTaskId === task.id}
            showAssigneeAvatar
            onCardFocus={onCardFocus}
          />
        </li>
      ))}
    </ul>
  );
};
