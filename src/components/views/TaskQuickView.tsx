"use client";

import { ArrowRight, Check, Pencil, X } from "lucide-react";
import type React from "react";
import { useId } from "react";

import { Button } from "@/components/primitives/Button";
import { Keycap } from "@/components/primitives/Keycap";
import { TaskTypeIcon } from "@/components/primitives/TaskTypeIcon";
import { UserAvatar } from "@/components/primitives/UserAvatar";
import {
  PRIORITY_BADGE_CLASSES,
  PRIORITY_EMOJIS,
  STATUS_ACCENT_DOT_CLASSES,
  STATUS_CHIP_CLASSES,
} from "@/lib/tasks/presentation";
import { getForwardTransition } from "@/lib/tasks/transitions";
import type { Task } from "@/lib/types/task";
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TASK_TYPE_LABELS,
  TaskStatus,
} from "@/lib/types/task";
import { cn } from "@/lib/utils";

import type { QuickViewNotice } from "@/providers/TaskQuickViewProvider";

type TaskQuickViewProps = {
  task: Task;
  isPinned: boolean;
  currentUserId: string;
  isCurrentUserMember: boolean;
  isAdvancing?: boolean;
  notice?: Pick<QuickViewNotice, "tone" | "message"> | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onAdvance?: (task: Task) => void;
};

export const TaskQuickView: React.FC<TaskQuickViewProps> = ({
  task,
  isPinned,
  currentUserId,
  isCurrentUserMember,
  isAdvancing = false,
  notice = null,
  onClose,
  onEdit,
  onAdvance,
}) => {
  const startHintId = useId();
  const statusLabel = TASK_STATUS_LABELS[task.status];
  const priorityLabel = TASK_PRIORITY_LABELS[task.priority];
  const typeLabel = TASK_TYPE_LABELS[task.type];
  const priorityEmoji = PRIORITY_EMOJIS[task.priority];
  const pointsLabel =
    task.points === null
      ? "Unestimated"
      : `${task.points} ${task.points === 1 ? "pt" : "pts"}`;

  const canEdit = isPinned && task.status !== TaskStatus.Done;
  const showFooter = canEdit || (isPinned && notice !== null);
  const transition = getForwardTransition(task, {
    actorId: currentUserId,
    actorIsMember: isCurrentUserMember,
  });
  const isCompleteAction = task.status === TaskStatus.Verification;

  return (
    <section
      data-task-quick-view="true"
      aria-label={`Task ${task.identifier} quick-view`}
      className="p-md flex flex-1 flex-col overflow-y-auto transition-opacity duration-150 ease-out"
    >
      <div className="gap-sm mb-sm flex min-h-8 items-center justify-between">
        <span className="bg-surface-muted px-xs text-mono-sm text-text-secondary rounded-sm py-0.5 font-mono">
          {task.identifier}
        </span>

        {isPinned ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close quick-view"
            onClick={onClose}
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      <h2 className="text-title-sm text-on-surface mb-md break-words">
        {task.title}
      </h2>

      <div className="gap-sm mb-lg flex flex-wrap items-center">
        <span className="gap-xs inline-flex items-center">
          <span
            className={cn(
              "gap-xs px-sm text-label-sm inline-flex items-center rounded-full py-0.5",
              STATUS_CHIP_CLASSES[task.status],
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-1.5 w-1.5 shrink-0 rounded-full",
                STATUS_ACCENT_DOT_CLASSES[task.status],
              )}
            />
            <span>{statusLabel}</span>
          </span>
          {canEdit ? <Keycap>S</Keycap> : null}
        </span>

        <span className="gap-xs inline-flex items-center">
          <span
            className={cn(
              "gap-xs px-xs text-label-sm inline-flex items-center rounded-sm py-0.5",
              PRIORITY_BADGE_CLASSES[task.priority],
            )}
          >
            {priorityEmoji ? (
              <span aria-hidden="true" className="leading-none">
                {priorityEmoji}
              </span>
            ) : null}
            <span>{priorityLabel}</span>
          </span>
          {canEdit ? <Keycap>P</Keycap> : null}
        </span>

        <span className="gap-xs inline-flex items-center">
          <span className="bg-surface-muted gap-xs px-xs text-label-sm text-text-secondary inline-flex items-center rounded-sm py-0.5">
            <TaskTypeIcon type={task.type} className="h-3.5 w-3.5" />
            <span>{typeLabel}</span>
          </span>
          {canEdit ? <Keycap>T</Keycap> : null}
        </span>

        <span className="gap-xs inline-flex items-center">
          <span className="text-caption text-text-secondary px-xs tabular-nums">
            {pointsLabel}
          </span>
          {canEdit ? <Keycap>⇧P</Keycap> : null}
        </span>
      </div>

      <dl className="space-y-md mb-lg">
        <div className="space-y-xs">
          <dt className="gap-xs text-label-sm text-text-secondary flex items-center justify-between">
            <span>Assignee</span>
            {canEdit ? <Keycap>A</Keycap> : null}
          </dt>
          <dd className="gap-xs flex items-center">
            {task.assignee ? (
              <>
                <UserAvatar
                  name={task.assignee.name}
                  avatarUrl={task.assignee.avatarUrl}
                  size="xs"
                />
                <span className="text-body-md text-on-surface truncate">
                  {task.assignee.name}
                </span>
              </>
            ) : (
              <span className="text-body-md text-text-secondary">
                Unassigned
              </span>
            )}
          </dd>
        </div>

        <div className="space-y-xs">
          <dt className="text-label-sm text-text-secondary">Description</dt>
          <dd>
            {task.description ? (
              <p className="text-body-md text-on-surface break-words whitespace-pre-wrap">
                {task.description}
              </p>
            ) : (
              <p className="text-body-md text-text-secondary">No description</p>
            )}
          </dd>
        </div>
      </dl>

      {showFooter ? (
        <div className="border-border pt-md space-y-sm mt-auto border-t">
          {notice ? (
            <div
              role={notice.tone === "error" ? "alert" : "status"}
              className={cn(
                "px-sm py-xs text-caption rounded-md border",
                notice.tone === "error"
                  ? "border-error-ink/25 bg-error-surface text-error-ink"
                  : "border-border bg-surface-muted text-text-secondary",
              )}
            >
              {notice.message}
            </div>
          ) : null}

          {canEdit &&
          onAdvance &&
          (transition.ok || transition.reason === "unassigned") ? (
            <div className="space-y-xs">
              <Button
                variant="primary"
                className="w-full"
                disabled={!transition.ok || isAdvancing}
                aria-busy={isAdvancing || undefined}
                aria-describedby={!transition.ok ? startHintId : undefined}
                onClick={() => onAdvance(task)}
              >
                {isCompleteAction ? (
                  <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                ) : (
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                )}
                <span>{transition.label}</span>
              </Button>

              {!transition.ok ? (
                <p
                  id={startHintId}
                  className="text-caption text-text-secondary"
                >
                  {transition.hint}
                </p>
              ) : null}
            </div>
          ) : null}

          {canEdit ? (
            <Button
              variant="secondary"
              className="w-full justify-between"
              data-quickview-edit-button="true"
              onClick={() => onEdit(task)}
            >
              <span className="gap-xs inline-flex items-center">
                <Pencil aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Edit</span>
              </span>
              <Keycap>Enter</Keycap>
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
};
