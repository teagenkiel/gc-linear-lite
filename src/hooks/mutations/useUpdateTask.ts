import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTaskAction } from "@/app/actions/tasks";
import type { UpdateTaskInput } from "@/lib/schemas/task";
import { normalizeTaskDescription } from "@/lib/schemas/task";
import { taskKeys } from "@/lib/tasks/query-keys";
import type { Task } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

export type UpdateTaskVariables = {
  taskId: string;
  taskIdentifier: string;
  patch: UpdateTaskInput;
  submittedSession: number;
};

type UseUpdateTaskOptions = {
  teamId: string;
  members: ReadonlyArray<TeamMember>;
  onUpdateError?: (error: Error, variables: UpdateTaskVariables) => void;
};

type UpdateTaskContext = {
  previousTask: Task | undefined;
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

      return { previousTask };
    },
    onError: (error, variables, context) => {
      const previousTask = context?.previousTask;
      if (previousTask) {
        const { taskId, patch } = variables;

        queryClient.setQueryData<Array<Task>>(queryKey, (current) =>
          current
            ? current.map((task) => {
                if (task.id !== taskId) {
                  return task;
                }

                return {
                  ...task,
                  title:
                    patch.title !== undefined ? previousTask.title : task.title,
                  description:
                    patch.description !== undefined
                      ? previousTask.description
                      : task.description,
                  status:
                    patch.status !== undefined
                      ? previousTask.status
                      : task.status,
                  priority:
                    patch.priority !== undefined
                      ? previousTask.priority
                      : task.priority,
                  type:
                    patch.type !== undefined ? previousTask.type : task.type,
                  points:
                    patch.points !== undefined
                      ? previousTask.points
                      : task.points,
                  assignee:
                    patch.assigneeId !== undefined
                      ? previousTask.assignee
                      : task.assignee,
                  updatedAt: previousTask.updatedAt,
                };
              })
            : current,
        );
      }

      onUpdateError?.(error, variables);
    },
    onSettled: (updatedTask) => {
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
