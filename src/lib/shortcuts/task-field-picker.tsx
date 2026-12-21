import { UserMinus } from "lucide-react";

import type { PickerOption } from "@/components/primitives/PickerList";
import { TaskTypeIcon } from "@/components/primitives/TaskTypeIcon";
import { UserAvatar } from "@/components/primitives/UserAvatar";
import type { UpdateTaskInput } from "@/lib/schemas/task";
import {
  PRIORITY_EMOJIS,
  STATUS_ACCENT_DOT_CLASSES,
} from "@/lib/tasks/presentation";
import { sortTeamMembersForGrid } from "@/lib/tasks/sort";
import { ASSIGN_SOMEONE_TO_START_HINT } from "@/lib/tasks/transitions";
import type { Task } from "@/lib/types/task";
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TASK_TYPE_LABELS,
  TaskPoints,
  TaskPriority,
  TaskStatus,
  TaskType,
  getNextTaskStatus,
  isInFlightStatus,
} from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";
import { cn } from "@/lib/utils";

export type TaskFieldMenuKind =
  "status" | "priority" | "points" | "assignee" | "type";

const UNESTIMATED_OPTION_ID = "__unestimated__";
const UNASSIGNED_OPTION_ID = "__unassigned__";

const STATUS_MENU_ORDER: ReadonlyArray<{
  value: TaskStatus;
  shortcutKey: string;
}> = [
  { value: TaskStatus.Open, shortcutKey: "1" },
  { value: TaskStatus.InProgress, shortcutKey: "2" },
  { value: TaskStatus.InReview, shortcutKey: "3" },
  { value: TaskStatus.Verification, shortcutKey: "4" },
  { value: TaskStatus.Done, shortcutKey: "5" },
];

const PRIORITY_MENU_ORDER: ReadonlyArray<{
  value: TaskPriority;
  shortcutKey: string;
}> = [
  { value: TaskPriority.Urgent, shortcutKey: "1" },
  { value: TaskPriority.High, shortcutKey: "2" },
  { value: TaskPriority.Medium, shortcutKey: "3" },
  { value: TaskPriority.Low, shortcutKey: "4" },
  { value: TaskPriority.None, shortcutKey: "0" },
];

const POINTS_MENU_ORDER: ReadonlyArray<{
  id: string;
  value: TaskPoints | null;
  label: string;
  shortcutKey: string;
}> = [
  { id: "1", value: TaskPoints.One, label: "1", shortcutKey: "1" },
  { id: "2", value: TaskPoints.Two, label: "2", shortcutKey: "2" },
  { id: "3", value: TaskPoints.Three, label: "3", shortcutKey: "3" },
  { id: "5", value: TaskPoints.Five, label: "5", shortcutKey: "5" },
  { id: "8", value: TaskPoints.Eight, label: "8", shortcutKey: "8" },
  {
    id: UNESTIMATED_OPTION_ID,
    value: null,
    label: "Unestimated",
    shortcutKey: "0",
  },
];

const TYPE_MENU_ORDER: ReadonlyArray<{
  value: TaskType;
  shortcutKey: string;
}> = [
  { value: TaskType.Feature, shortcutKey: "1" },
  { value: TaskType.Bug, shortcutKey: "2" },
  { value: TaskType.Chore, shortcutKey: "3" },
];

const FIELD_ACTION_TITLES: Record<TaskFieldMenuKind, string> = {
  status: "Set status",
  priority: "Set priority",
  points: "Set points",
  assignee: "Set assignee",
  type: "Set task type",
};

export type TaskFieldPickerConfig = {
  title: string;
  options: Array<PickerOption>;
  initialHighlightedId: string | null;
};

export type TaskFieldContext = {
  task: Task;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
  isCurrentUserMember: boolean;
};

type PickerOptionsResult = Pick<
  TaskFieldPickerConfig,
  "options" | "initialHighlightedId"
>;

function buildStatusPicker({
  task,
  isCurrentUserMember,
}: TaskFieldContext): PickerOptionsResult {
  const cannotAutoAssign = task.assignee === null && !isCurrentUserMember;
  const options: Array<PickerOption> = STATUS_MENU_ORDER.map(
    ({ value, shortcutKey }) => {
      const disabled = cannotAutoAssign && value !== TaskStatus.Open;
      return {
        id: value,
        label: TASK_STATUS_LABELS[value],
        shortcutKey,
        checked: task.status === value,
        disabled,
        disabledReason: disabled ? ASSIGN_SOMEONE_TO_START_HINT : undefined,
        leading: (
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 shrink-0 rounded-full",
              STATUS_ACCENT_DOT_CLASSES[value],
            )}
          />
        ),
      };
    },
  );

  const initialHighlightedId = cannotAutoAssign
    ? task.status
    : (getNextTaskStatus(task.status) ?? task.status);

  return { options, initialHighlightedId };
}

function buildPriorityPicker(task: Task): PickerOptionsResult {
  const options: Array<PickerOption> = PRIORITY_MENU_ORDER.map(
    ({ value, shortcutKey }) => {
      const emoji = PRIORITY_EMOJIS[value];
      return {
        id: value,
        label: TASK_PRIORITY_LABELS[value],
        shortcutKey,
        checked: task.priority === value,
        leading: emoji ? (
          <span aria-hidden="true" className="w-4 text-center leading-none">
            {emoji}
          </span>
        ) : (
          <span aria-hidden="true" className="w-4" />
        ),
      };
    },
  );

  return { options, initialHighlightedId: task.priority };
}

function buildPointsPicker(task: Task): PickerOptionsResult {
  const options: Array<PickerOption> = POINTS_MENU_ORDER.map((item) => ({
    id: item.id,
    label: item.label,
    shortcutKey: item.shortcutKey,
    checked: task.points === item.value,
  }));

  return {
    options,
    initialHighlightedId:
      task.points === null ? UNESTIMATED_OPTION_ID : String(task.points),
  };
}

function buildAssigneePicker({
  task,
  members,
  currentUserId,
}: TaskFieldContext): PickerOptionsResult {
  const orderedMembers = sortTeamMembersForGrid(members, currentUserId);
  const options: Array<PickerOption> = orderedMembers.map((member) => ({
    id: member.id,
    label: member.name,
    meta: member.id === currentUserId ? "You" : undefined,
    checked: task.assignee?.id === member.id,
    leading: (
      <UserAvatar name={member.name} avatarUrl={member.avatarUrl} size="xs" />
    ),
  }));

  const currentAssignee = task.assignee;
  if (
    currentAssignee !== null &&
    !orderedMembers.some((member) => member.id === currentAssignee.id)
  ) {
    options.push({
      id: currentAssignee.id,
      label: currentAssignee.name,
      meta: "Former member",
      checked: true,
      leading: (
        <UserAvatar
          name={currentAssignee.name}
          avatarUrl={currentAssignee.avatarUrl}
          size="xs"
        />
      ),
    });
  }

  const unassignedDisabled = isInFlightStatus(task.status);
  options.push({
    id: UNASSIGNED_OPTION_ID,
    label: "Unassigned",
    checked: currentAssignee === null,
    disabled: unassignedDisabled,
    disabledReason: unassignedDisabled
      ? "In Flight tasks must have an assignee"
      : undefined,
    leading: (
      <UserMinus
        aria-hidden="true"
        className="text-text-secondary h-4 w-4 shrink-0"
      />
    ),
  });

  return {
    options,
    initialHighlightedId: currentAssignee?.id ?? UNASSIGNED_OPTION_ID,
  };
}

function buildTypePicker(task: Task): PickerOptionsResult {
  const options: Array<PickerOption> = TYPE_MENU_ORDER.map(
    ({ value, shortcutKey }) => ({
      id: value,
      label: TASK_TYPE_LABELS[value],
      shortcutKey,
      checked: task.type === value,
      leading: <TaskTypeIcon type={value} className="h-4 w-4" />,
    }),
  );

  return { options, initialHighlightedId: task.type };
}

export function buildTaskFieldPickerConfig(
  field: TaskFieldMenuKind,
  context: TaskFieldContext,
): TaskFieldPickerConfig {
  const title = `${context.task.identifier} · ${FIELD_ACTION_TITLES[field]}`;

  switch (field) {
    case "status":
      return { title, ...buildStatusPicker(context) };
    case "priority":
      return { title, ...buildPriorityPicker(context.task) };
    case "points":
      return { title, ...buildPointsPicker(context.task) };
    case "assignee":
      return { title, ...buildAssigneePicker(context) };
    case "type":
      return { title, ...buildTypePicker(context.task) };
  }
}

export function resolveTaskFieldPatch(
  field: TaskFieldMenuKind,
  optionId: string,
  {
    task,
    currentUserId,
    isCurrentUserMember,
  }: Pick<TaskFieldContext, "task" | "currentUserId" | "isCurrentUserMember">,
): UpdateTaskInput | null {
  switch (field) {
    case "status": {
      const nextStatus = STATUS_MENU_ORDER.find(
        (item) => item.value === optionId,
      )?.value;
      if (!nextStatus || nextStatus === task.status) {
        return null;
      }

      if (task.assignee === null && nextStatus !== TaskStatus.Open) {
        if (!isCurrentUserMember) {
          return null;
        }
        return { status: nextStatus, assigneeId: currentUserId };
      }

      return { status: nextStatus };
    }

    case "priority": {
      const nextPriority = PRIORITY_MENU_ORDER.find(
        (item) => item.value === optionId,
      )?.value;
      return !nextPriority || nextPriority === task.priority
        ? null
        : { priority: nextPriority };
    }

    case "points": {
      const matched = POINTS_MENU_ORDER.find((item) => item.id === optionId);
      return !matched || matched.value === task.points
        ? null
        : { points: matched.value };
    }

    case "assignee": {
      if (optionId === UNASSIGNED_OPTION_ID) {
        return task.assignee === null || isInFlightStatus(task.status)
          ? null
          : { assigneeId: null };
      }

      return optionId === task.assignee?.id ? null : { assigneeId: optionId };
    }

    case "type": {
      const nextType = TYPE_MENU_ORDER.find(
        (item) => item.value === optionId,
      )?.value;
      return !nextType || nextType === task.type ? null : { type: nextType };
    }
  }
}
