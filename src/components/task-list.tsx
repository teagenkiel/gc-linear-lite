"use client";

import type { ReactNode } from "react";

import { useTeamTasks } from "@/lib/tasks/queries";
import type { Task } from "@/lib/types/task";
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS } from "@/lib/types/task";

type TaskListProps = {
  teamId: string;
  onSelectTask?: (task: Task) => void;
};

function TaskListSkeleton(): ReactNode {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading tasks"
      className="border-border bg-surface divide-border divide-y rounded-lg border"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="gap-md px-lg py-md flex items-center justify-between"
        >
          <div className="gap-md flex min-w-0 flex-1 items-center">
            <div className="bg-surface-muted h-4 w-16 shrink-0 animate-pulse rounded-sm" />
            <div className="bg-surface-muted h-4 w-2/3 max-w-md animate-pulse rounded-sm" />
          </div>
          <div className="gap-lg hidden shrink-0 items-center md:flex">
            <div className="bg-surface-muted h-4 w-20 animate-pulse rounded-sm" />
            <div className="bg-surface-muted h-4 w-14 animate-pulse rounded-sm" />
            <div className="bg-surface-muted h-4 w-8 animate-pulse rounded-sm" />
            <div className="bg-surface-muted h-4 w-24 animate-pulse rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TaskList({ teamId, onSelectTask }: TaskListProps): ReactNode {
  const {
    data: tasks,
    isPending,
    isError,
    error,
    refetch,
  } = useTeamTasks(teamId);

  if (isPending) {
    return <TaskListSkeleton />;
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="border-border bg-error-surface p-lg gap-md flex flex-col items-start justify-between rounded-lg border sm:flex-row sm:items-center"
      >
        <p className="text-body-md text-error-ink">
          {error instanceof Error ? error.message : "Failed to load tasks."}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="border-border-control bg-surface px-md text-label-md text-on-surface hover:bg-surface-muted inline-flex h-9 shrink-0 items-center rounded-md border transition-colors duration-150 ease-out"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div
        role="status"
        className="border-border bg-surface p-xl rounded-lg border text-center"
      >
        <p className="text-body-md text-text-secondary">No tasks yet</p>
      </div>
    );
  }

  return (
    <section
      aria-label="Tasks"
      className="border-border bg-surface rounded-lg border"
    >
      <div
        aria-hidden="true"
        className="border-border px-lg py-sm text-label-sm text-text-secondary md:gap-md hidden border-b md:grid md:grid-cols-[5.5rem_minmax(0,1fr)_7.5rem_5.5rem_4rem_10rem] md:items-center"
      >
        <span>Identifier</span>
        <span>Title</span>
        <span>Status</span>
        <span>Priority</span>
        <span className="text-right">Points</span>
        <span>Assignee</span>
      </div>

      <ul role="list" className="divide-border divide-y">
        {tasks.map((task) => {
          const statusLabel = TASK_STATUS_LABELS[task.status];
          const priorityLabel = TASK_PRIORITY_LABELS[task.priority];
          const assigneeLabel = task.assignee?.name ?? "Unassigned";

          return (
            <li key={task.id}>
              <button
                type="button"
                data-task-identifier={task.identifier}
                onClick={() => onSelectTask?.(task)}
                className="px-lg py-md hover:bg-surface-muted gap-xs md:gap-md flex w-full flex-col text-left transition-colors duration-150 ease-out focus-visible:relative focus-visible:z-10 md:grid md:grid-cols-[5.5rem_minmax(0,1fr)_7.5rem_5.5rem_4rem_10rem] md:items-center"
              >
                <span className="text-mono-sm text-text-secondary shrink-0 font-mono">
                  {task.identifier}
                </span>

                <span className="text-body-md text-on-surface min-w-0 truncate font-medium md:font-normal">
                  {task.title}
                </span>

                <span className="gap-sm text-caption text-text-secondary flex flex-wrap items-center md:contents">
                  <span className="md:text-body-md md:text-text-secondary truncate">
                    {statusLabel}
                  </span>
                  <span aria-hidden="true" className="md:hidden">
                    ·
                  </span>
                  <span className="md:text-body-md md:text-text-secondary truncate">
                    {priorityLabel}
                  </span>
                  {task.points !== null ? (
                    <>
                      <span aria-hidden="true" className="md:hidden">
                        ·
                      </span>
                      <span className="md:text-body-md md:text-text-secondary tabular-nums md:text-right">
                        {task.points}
                      </span>
                    </>
                  ) : (
                    <span className="hidden md:inline md:text-right" />
                  )}
                  <span aria-hidden="true" className="md:hidden">
                    ·
                  </span>
                  <span className="md:text-body-md md:text-text-secondary truncate">
                    {assigneeLabel}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
