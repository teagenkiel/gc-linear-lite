import type { Task } from "@/lib/types/task";
import {
  TaskStatus,
  getForwardStatusActionLabel,
  getNextTaskStatus,
} from "@/lib/types/task";

export const ASSIGN_SOMEONE_TO_START_HINT = "Assign someone to start";

export type ForwardTransitionActor = {
  actorId: string;
  actorIsMember: boolean;
};

export type ForwardTransitionResult =
  | {
      ok: true;
      nextStatus: TaskStatus;
      nextAssigneeId: string | null;
      assignsActor: boolean;
      label: string;
    }
  | { ok: false; reason: "already_done" }
  | {
      ok: false;
      reason: "unassigned";
      label: string;
      hint: typeof ASSIGN_SOMEONE_TO_START_HINT;
    };

export function getForwardTransition(
  task: Pick<Task, "status" | "assignee">,
  actor: ForwardTransitionActor,
): ForwardTransitionResult {
  const nextStatus = getNextTaskStatus(task.status);
  const label = getForwardStatusActionLabel(task.status);

  if (!nextStatus || !label) {
    return { ok: false, reason: "already_done" };
  }

  const currentAssigneeId = task.assignee?.id ?? null;

  if (task.status === TaskStatus.Open && currentAssigneeId === null) {
    if (!actor.actorIsMember) {
      return {
        ok: false,
        reason: "unassigned",
        label,
        hint: ASSIGN_SOMEONE_TO_START_HINT,
      };
    }

    return {
      ok: true,
      nextStatus,
      nextAssigneeId: actor.actorId,
      assignsActor: true,
      label,
    };
  }

  return {
    ok: true,
    nextStatus,
    nextAssigneeId: currentAssigneeId,
    assignsActor: false,
    label,
  };
}
