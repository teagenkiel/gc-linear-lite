import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTaskAction } from "@/app/actions/tasks";
import type { UpdateTaskInput } from "@/lib/schemas/task";
import { normalizeTaskDescription } from "@/lib/schemas/task";
import { taskKeys } from "@/lib/tasks/query-keys";
import type { Task } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type PatchFieldKey = keyof UpdateTaskInput;

const PATCH_FIELD_KEYS: ReadonlyArray<PatchFieldKey> = [
  "title",
  "description",
  "status",
  "priority",
  "type",
  "points",
  "assigneeId",
];

// Monotonic per-task/per-field sequence tracker so an earlier server response or rollback
// never overwrites a newer in-flight optimistic edit on the same Task.
let mutationSeqCounter = 0;
const latestSeqByTaskField = new Map<string, number>();

function fieldSeqKey(taskId: string, field: PatchFieldKey): string {
  return `${taskId}:${field}`;
}

function getPatchedFields(patch: UpdateTaskInput): Array<PatchFieldKey> {
  return PATCH_FIELD_KEYS.filter((field) => patch[field] !== undefined);
}

function mergeTaskFields(
  target: Task,
  source: Task,
  fields: ReadonlyArray<PatchFieldKey>,
): Task {
  const next: Task = { ...target, updatedAt: source.updatedAt };

  for (const field of fields) {
    switch (field) {
      case "title":
        next.title = source.title;
        break;
      case "description":
        next.description = source.description;
        break;
      case "status":
        next.status = source.status;
        break;
      case "priority":
        next.priority = source.priority;
        break;
      case "type":
        next.type = source.type;
        break;
      case "points":
        next.points = source.points;
        break;
      case "assigneeId":
        next.assignee = source.assignee;
        break;
    }
  }

  return next;
}

export type UpdateTaskVariables = {
  taskId: string;
  taskIdentifier: string;
  patch: UpdateTaskInput;
  submittedSession?: number;
};

type UseUpdateTaskOptions = {
  teamId: string;
  members: ReadonlyArray<TeamMember>;
  onUpdateError?: (
    error: Error,
    variables: UpdateTaskVariables,
    previousTask?: Task,
  ) => void;
};

type UpdateTaskContext = {
  previousTask: Task | undefined;
  seq: number;
  patchedFields: Array<PatchFieldKey>;
};

export function useUpdateTask({
  teamId,
  members,
  onUpdateError,
}: UseUpdateTaskOptions) {
  const queryClient = useQueryClient();
  const queryKey = taskKeys.list(teamId);

  return useMutation<Task, Error, UpdateTaskVariables, UpdateTaskContext>({
    mutationFn: async ({ taskId, patch }) => {
      const result = await updateTaskAction(taskId, patch);
      if (!result.ok) {
        throw new Error(result.error);
      }
      return result.task;
    },
    onMutate: async ({ taskId, patch }) => {
      await queryClient.cancelQueries({ queryKey });

      const seq = ++mutationSeqCounter;
      const patchedFields = getPatchedFields(patch);
      for (const field of patchedFields) {
        latestSeqByTaskField.set(fieldSeqKey(taskId, field), seq);
      }

      const existingTasks = queryClient.getQueryData<Array<Task>>(queryKey);
      const previousTask = existingTasks?.find((task) => task.id === taskId);

      queryClient.setQueryData<Array<Task>>(queryKey, (current) => {
        if (!current) {
          return current;
        }

        return current.map((task) => {
          if (task.id !== taskId) {
            return task;
          }

          let nextAssignee = task.assignee;
          if (patch.assigneeId !== undefined) {
            nextAssignee =
              patch.assigneeId === null
                ? null
                : (members.find((member) => member.id === patch.assigneeId) ??
                  task.assignee);
          }

          return {
            ...task,
            title: patch.title !== undefined ? patch.title : task.title,
            description:
              patch.description !== undefined
                ? normalizeTaskDescription(patch.description)
                : task.description,
            status: patch.status !== undefined ? patch.status : task.status,
            priority:
              patch.priority !== undefined ? patch.priority : task.priority,
            type: patch.type !== undefined ? patch.type : task.type,
            points: patch.points !== undefined ? patch.points : task.points,
            assignee: nextAssignee,
            updatedAt: new Date().toISOString(),
          };
        });
      });

      return { previousTask, seq, patchedFields };
    },
    onError: (error, variables, context) => {
      const previousTask = context?.previousTask;
      if (previousTask && context) {
        const ownedFields = context.patchedFields.filter(
          (field) =>
            latestSeqByTaskField.get(fieldSeqKey(variables.taskId, field)) ===
            context.seq,
        );

        if (ownedFields.length > 0) {
          queryClient.setQueryData<Array<Task>>(queryKey, (current) =>
            current
              ? current.map((task) =>
                  task.id === variables.taskId
                    ? mergeTaskFields(task, previousTask, ownedFields)
                    : task,
                )
              : current,
          );
        }
      }

      onUpdateError?.(error, variables, previousTask);
    },
    onSettled: (updatedTask, _error, variables, context) => {
      if (context) {
        const ownedFields = context.patchedFields.filter(
          (field) =>
            latestSeqByTaskField.get(fieldSeqKey(variables.taskId, field)) ===
            context.seq,
        );

        for (const field of ownedFields) {
          latestSeqByTaskField.delete(fieldSeqKey(variables.taskId, field));
        }

        if (updatedTask && ownedFields.length > 0) {
          queryClient.setQueryData<Array<Task>>(queryKey, (current) =>
            current
              ? current.map((task) =>
                  task.id === updatedTask.id
                    ? mergeTaskFields(task, updatedTask, ownedFields)
                    : task,
                )
              : [updatedTask],
          );
        }
        return;
      }

      if (!updatedTask) {
        return;
      }

      queryClient.setQueryData<Array<Task>>(queryKey, (current) =>
        current
          ? current.map((task) =>
              task.id === updatedTask.id ? updatedTask : task,
            )
          : [updatedTask],
      );
    },
  });
}
