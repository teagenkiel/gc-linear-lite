import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTaskAction } from "@/app/actions/tasks";
import type { UpdateTaskInput } from "@/lib/schemas/task";
import { normalizeTaskDescription } from "@/lib/schemas/task";
import { taskKeys } from "@/lib/tasks/query-keys";
import type { Task } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type UseUpdateTaskOptions = {
  teamId: string;
  members: ReadonlyArray<TeamMember>;
};

type UpdateTaskVariables = {
  taskId: string;
  patch: UpdateTaskInput;
};

type UpdateTaskContext = {
  previousTask: Task | undefined;
};

export function useUpdateTask({ teamId, members }: UseUpdateTaskOptions) {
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
            points: patch.points !== undefined ? patch.points : task.points,
            assignee: nextAssignee,
            updatedAt: new Date().toISOString(),
          };
        });
      });

      return { previousTask };
    },
    onError: (_error, { taskId }, context) => {
      const previousTask = context?.previousTask;
      if (!previousTask) {
        return;
      }

      queryClient.setQueryData<Array<Task>>(queryKey, (current) =>
        current
          ? current.map((task) => (task.id === taskId ? previousTask : task))
          : current,
      );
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
