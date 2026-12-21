"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useEffect, useId } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/primitives/Button";
import { Input } from "@/components/primitives/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/primitives/Select";
import { TaskTypeIcon } from "@/components/primitives/TaskTypeIcon";
import { Textarea } from "@/components/primitives/Textarea";
import type { TaskFormValues } from "@/lib/schemas/task";
import { taskFormSchema } from "@/lib/schemas/task";
import type { TaskAssignee } from "@/lib/types/task";
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TASK_TYPE_LABELS,
  TaskPoints,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

const UNESTIMATED_VALUE = "__unestimated__";
const UNASSIGNED_VALUE = "__unassigned__";
const TASK_STATUS_VALUES: ReadonlyArray<TaskStatus> = Object.values(TaskStatus);
const TASK_PRIORITY_VALUES: ReadonlyArray<TaskPriority> =
  Object.values(TaskPriority);
const TASK_TYPE_VALUES: ReadonlyArray<TaskType> = Object.values(TaskType);
const TASK_POINT_VALUES: ReadonlyArray<TaskPoints> = Object.values(TaskPoints);

export type TaskDirtyFields = Partial<Record<keyof TaskFormValues, boolean>>;

type TaskFormProps = {
  mode: "create" | "edit";
  defaultValues: TaskFormValues;
  initialDraft?: TaskFormValues;
  members: ReadonlyArray<TeamMember>;
  formerAssignee?: TaskAssignee | null;
  serverError?: string | null;
  submitLabel?: string;
  onSubmit: (values: TaskFormValues, dirtyFields: TaskDirtyFields) => void;
  onDirtyChange?: (isDirty: boolean) => void;
  onCancel: () => void;
};

function parsePointsValue(value: string): TaskPoints | null {
  if (value === UNESTIMATED_VALUE) {
    return null;
  }

  return TASK_POINT_VALUES.find((point) => String(point) === value) ?? null;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  mode,
  defaultValues,
  initialDraft,
  members,
  formerAssignee,
  serverError,
  submitLabel = "Save",
  onSubmit,
  onDirtyChange,
  onCancel,
}) => {
  const formId = useId();
  const titleId = `${formId}-title`;
  const titleErrorId = `${formId}-title-error`;
  const descriptionId = `${formId}-description`;
  const statusId = `${formId}-status`;
  const priorityId = `${formId}-priority`;
  const pointsId = `${formId}-points`;
  const typeId = `${formId}-type`;
  const assigneeId = `${formId}-assignee`;
  const assigneeErrorId = `${formId}-assignee-error`;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  useEffect(() => {
    if (initialDraft) {
      reset(initialDraft, { keepDefaultValues: true });
    }
  }, [initialDraft, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const submitForm = handleSubmit((values) => {
    onSubmit(values, {
      title: Boolean(dirtyFields.title),
      description: Boolean(dirtyFields.description),
      status: Boolean(dirtyFields.status),
      priority: Boolean(dirtyFields.priority),
      type: Boolean(dirtyFields.type),
      points: Boolean(dirtyFields.points),
      assigneeId: Boolean(dirtyFields.assigneeId),
    });
  });

  function handleKeyDown(event: React.KeyboardEvent<HTMLFormElement>): void {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void submitForm();
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void submitForm(event)}
      onKeyDown={handleKeyDown}
      className="space-y-lg"
    >
      {serverError ? (
        <div
          role="alert"
          className="border-error-ink/25 bg-error-surface px-md py-sm text-body-md text-error-ink rounded-md border"
        >
          {serverError}
        </div>
      ) : null}

      <div className="space-y-xs">
        <label
          htmlFor={titleId}
          className="text-label-md text-on-surface block"
        >
          Title
        </label>
        <Input
          id={titleId}
          type="text"
          autoFocus
          placeholder="Summarize the task"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? titleErrorId : undefined}
          {...register("title")}
        />
        {errors.title ? (
          <p
            id={titleErrorId}
            role="alert"
            className="text-caption text-error-ink"
          >
            {errors.title.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-xs">
        <label
          htmlFor={descriptionId}
          className="text-label-md text-on-surface block"
        >
          Description
        </label>
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <Textarea
              id={descriptionId}
              placeholder="Add context or details (optional)"
              value={field.value ?? ""}
              onBlur={field.onBlur}
              name={field.name}
              onChange={(event) => {
                const nextValue = event.target.value;
                field.onChange(nextValue === "" ? null : nextValue);
              }}
            />
          )}
        />
      </div>

      <div className="space-y-md">
        <div className="gap-md grid grid-cols-1 sm:grid-cols-3">
          <div className="space-y-xs">
            <label
              htmlFor={priorityId}
              className="text-label-md text-on-surface block"
            >
              Priority
            </label>
            <Controller
              control={control}
              name="priority"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    const matched = TASK_PRIORITY_VALUES.find(
                      (priority) => priority === value,
                    );
                    if (matched) {
                      field.onChange(matched);
                    }
                  }}
                >
                  <SelectTrigger id={priorityId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_PRIORITY_VALUES.map((priority) => (
                      <SelectItem key={priority} value={priority}>
                        {TASK_PRIORITY_LABELS[priority]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-xs">
            <label
              htmlFor={pointsId}
              className="text-label-md text-on-surface block"
            >
              Points
            </label>
            <Controller
              control={control}
              name="points"
              render={({ field }) => (
                <Select
                  value={
                    field.value === null
                      ? UNESTIMATED_VALUE
                      : String(field.value)
                  }
                  onValueChange={(value) =>
                    field.onChange(parsePointsValue(value))
                  }
                >
                  <SelectTrigger id={pointsId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UNESTIMATED_VALUE}>
                      Unestimated
                    </SelectItem>
                    {TASK_POINT_VALUES.map((points) => (
                      <SelectItem key={points} value={String(points)}>
                        {points}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-xs">
            <label
              htmlFor={typeId}
              className="text-label-md text-on-surface block"
            >
              Task Type
            </label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    const matched = TASK_TYPE_VALUES.find(
                      (taskType) => taskType === value,
                    );
                    if (matched) {
                      field.onChange(matched);
                    }
                  }}
                >
                  <SelectTrigger id={typeId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_TYPE_VALUES.map((taskType) => (
                      <SelectItem key={taskType} value={taskType}>
                        <span className="gap-xs inline-flex items-center">
                          <TaskTypeIcon
                            type={taskType}
                            className="h-3.5 w-3.5"
                          />
                          <span>{TASK_TYPE_LABELS[taskType]}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <div
          className={
            mode === "edit"
              ? "gap-md grid grid-cols-1 sm:grid-cols-2"
              : "gap-md grid grid-cols-1"
          }
        >
          {mode === "edit" ? (
            <div className="space-y-xs">
              <label
                htmlFor={statusId}
                className="text-label-md text-on-surface block"
              >
                Status
              </label>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      const matched = TASK_STATUS_VALUES.find(
                        (status) => status === value,
                      );
                      if (matched) {
                        field.onChange(matched);
                      }
                    }}
                  >
                    <SelectTrigger id={statusId}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_STATUS_VALUES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {TASK_STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          ) : null}

          <div className="space-y-xs">
            <label
              htmlFor={assigneeId}
              className="text-label-md text-on-surface block"
            >
              Assignee
            </label>
            <Controller
              control={control}
              name="assigneeId"
              render={({ field }) => {
                const currentValue = field.value ?? UNASSIGNED_VALUE;
                const isFormerMemberSelected =
                  formerAssignee !== null &&
                  formerAssignee !== undefined &&
                  field.value === formerAssignee.id &&
                  !members.some((member) => member.id === formerAssignee.id);

                return (
                  <Select
                    value={currentValue}
                    onValueChange={(value) =>
                      field.onChange(value === UNASSIGNED_VALUE ? null : value)
                    }
                  >
                    <SelectTrigger
                      id={assigneeId}
                      aria-invalid={Boolean(errors.assigneeId)}
                      aria-describedby={
                        errors.assigneeId ? assigneeErrorId : undefined
                      }
                    >
                      <SelectValue>
                        {isFormerMemberSelected
                          ? formerAssignee.name
                          : undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UNASSIGNED_VALUE}>
                        Unassigned
                      </SelectItem>
                      {members.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                );
              }}
            />
            {errors.assigneeId ? (
              <p
                id={assigneeErrorId}
                role="alert"
                className="text-caption text-error-ink"
              >
                {errors.assigneeId.message}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="border-border pt-lg gap-md flex flex-col-reverse border-t sm:flex-row sm:items-center sm:justify-between">
        <p className="text-caption text-text-secondary gap-xs hidden items-center sm:flex">
          <kbd className="border-border bg-surface-muted px-xs text-mono-sm text-text-secondary rounded-sm border font-mono">
            ⌘Enter
          </kbd>
          <span>to save</span>
        </p>

        <div className="gap-sm flex flex-col-reverse sm:flex-row sm:items-center">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
};
