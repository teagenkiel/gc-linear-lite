"use client";

import type React from "react";

import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import type { Task } from "@/lib/types/task";
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS } from "@/lib/types/task";

type TaskListProps = {
  teamId: string;
  onSelectTask?: (task: Task) => void;
};

type TaskListErrorBannerProps = {
  message: string;
  onRetry: () => void;
};

const TaskListErrorBanner: React.FC<TaskListErrorBannerProps> = ({
  message,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="border-border bg-error-surface p-lg gap-md flex flex-col items-start justify-between rounded-lg border sm:flex-row sm:items-center"
    >
      <p className="text-body-md text-error-ink">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="border-border-control bg-surface px-md text-label-md text-on-surface hover:bg-surface-muted inline-flex h-9 shrink-0 items-center rounded-md border transition-colors duration-150 ease-out"
      >
        Retry
      </button>
    </div>
  );
};

const TaskListSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading tasks"
      className="border-border bg-surface divide-border @container divide-y rounded-lg border"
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
          <div className="gap-lg hidden shrink-0 items-center @2xl:flex">
            <div className="bg-surface-muted h-4 w-20 animate-pulse rounded-sm" />
            <div className="bg-surface-muted h-4 w-14 animate-pulse rounded-sm" />
            <div className="bg-surface-muted h-4 w-8 animate-pulse rounded-sm" />
            <div className="bg-surface-muted h-4 w-24 animate-pulse rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TaskList: React.FC<TaskListProps> = ({ teamId, onSelectTask }) => {
  const {
    data: tasks,
    isPending,
    isError,
    error,
    refetch,
  } = useTeamTasks(teamId);

  const errorMessage =
    error instanceof Error ? error.message : "Failed to load tasks.";

  if (isPending) {
    return <TaskListSkeleton />;
  }

  if (isError && tasks === undefined) {
    return (
      <TaskListErrorBanner
        message={errorMessage}
        onRetry={() => void refetch()}
      />
    );
  }

  const refreshErrorBanner = isError ? (
    <TaskListErrorBanner
      message={`Could not refresh tasks. ${errorMessage}`}
      onRetry={() => void refetch()}
    />
  ) : null;

  if (!tasks || tasks.length === 0) {
    return (
      <div className="space-y-md">
        {refreshErrorBanner}
        <div
          role="status"
          className="border-border bg-surface p-xl rounded-lg border text-center"
        >
          <p className="text-body-md text-text-secondary">No tasks yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-md">
      {refreshErrorBanner}
      <section
        aria-label="Tasks"
        className="border-border bg-surface @container rounded-lg border"
      >
        <div
          aria-hidden="true"
          className="border-border px-lg py-sm text-label-sm text-text-secondary @2xl:gap-md hidden border-b @2xl:grid @2xl:grid-cols-[5rem_minmax(0,1fr)_6.5rem_4.5rem_3.5rem_8.5rem] @2xl:items-center"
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
                  className="px-lg py-md hover:bg-surface-muted gap-xs @2xl:gap-md flex w-full flex-col text-left transition-colors duration-150 ease-out focus-visible:relative focus-visible:z-10 @2xl:grid @2xl:grid-cols-[5rem_minmax(0,1fr)_6.5rem_4.5rem_3.5rem_8.5rem] @2xl:items-center"
                >
                  <span className="text-mono-sm text-text-secondary shrink-0 font-mono">
                    {task.identifier}
                  </span>

                  <span className="text-body-md text-on-surface min-w-0 truncate font-medium @2xl:font-normal">
                    {task.title}
                  </span>

                  <span className="gap-sm text-caption text-text-secondary flex flex-wrap items-center @2xl:contents">
                    <span className="@2xl:text-body-md @2xl:text-text-secondary truncate">
                      {statusLabel}
                    </span>
                    <span aria-hidden="true" className="@2xl:hidden">
                      ·
                    </span>
                    <span className="@2xl:text-body-md @2xl:text-text-secondary truncate">
                      {priorityLabel}
                    </span>
                    {task.points !== null ? (
                      <>
                        <span aria-hidden="true" className="@2xl:hidden">
                          ·
                        </span>
                        <span className="@2xl:text-body-md @2xl:text-text-secondary tabular-nums @2xl:text-right">
                          {task.points}
                        </span>
                      </>
                    ) : (
                      <span className="hidden @2xl:inline @2xl:text-right" />
                    )}
                    <span aria-hidden="true" className="@2xl:hidden">
                      ·
                    </span>
                    <span className="@2xl:text-body-md @2xl:text-text-secondary truncate">
                      {assigneeLabel}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
