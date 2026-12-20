"use client";

import type React from "react";

import { TaskCard } from "@/components/views/TaskCard";
import { sortTasksForQueue } from "@/lib/tasks/sort";
import type { Task } from "@/lib/types/task";

type BacklogGridProps = {
  tasks: ReadonlyArray<Task>;
  selectedTaskId?: string | null;
  onSelectTask?: (task: Task) => void;
  onHoverStartTask?: (task: Task) => void;
  onHoverEndTask?: (task: Task) => void;
  onFocusTask?: (task: Task) => void;
  onBlurTask?: (task: Task) => void;
};

export const BacklogGrid: React.FC<BacklogGridProps> = ({
  tasks,
  selectedTaskId,
  onSelectTask,
  onHoverStartTask,
  onHoverEndTask,
  onFocusTask,
  onBlurTask,
}) => {
  const orderedTasks = sortTasksForQueue(tasks);

  if (orderedTasks.length === 0) {
    return (
      <div role="status" className="py-lg text-center">
        <p className="text-body-md text-text-secondary">No open tasks</p>
      </div>
    );
  }

  return (
    <ul
      role="list"
      aria-label="Backlog tasks"
      className="gap-sm grid grid-cols-[repeat(auto-fill,var(--spacing-task-card-width))]"
    >
      {orderedTasks.map((task) => (
        <li key={task.id} className="flex">
          <TaskCard
            task={task}
            showAssigneeAvatar
            selected={selectedTaskId === task.id}
            onSelect={onSelectTask}
            onHoverStart={onHoverStartTask}
            onHoverEnd={onHoverEndTask}
            onCardFocus={onFocusTask}
            onCardBlur={onBlurTask}
          />
        </li>
      ))}
    </ul>
  );
};
