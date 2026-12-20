import { useMutation, useQueryClient } from "@tanstack/react-query";

import { advanceTaskStatusAction } from "@/app/actions/tasks";
import { taskKeys } from "@/lib/tasks/query-keys";
import type { Task } from "@/lib/types/task";
import { TaskStatus, getNextTaskStatus } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

export type AdvanceTaskStatusVariables = {
  taskId: string;
};

type UseAdvanceTaskStatusOptions = {
  teamId: string;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
  onAdvanceError?: (
    error: Error,
    variables: AdvanceTaskStatusVariables,
  ) => void;
};

type AdvanceTaskStatusContext = {
  previousTask: Task | undefined;
};

export function useAdvanceTaskStatus({
  teamId,
  members,
  currentUserId,
  onAdvanceError,
}: UseAdvanceTaskStatusOptions) {
  const queryClient = useQueryClient();
  const queryKey = taskKeys.list(teamId);

  return useMutation<
    Task,
    Error,
    AdvanceTaskStatusVariables,
    AdvanceTaskStatusContext
  >({
    mutationFn: async ({ taskId }) => {
      const result = await advanceTaskStatusAction(taskId);
      if (!result.ok) {
        throw new Error(result.error);
      }
      return result.task;
    },
    onMutate: async ({ taskId }) => {
      await queryClient.cancelQueries({ queryKey });

      const existingTasks = queryClient.getQueryData<Array<Task>>(queryKey);
      const previousTask = existingTasks?.find((task) => task.id === taskId);

      if (!previousTask) {
        return { previousTask: undefined };
      }

      const nextStatus = getNextTaskStatus(previousTask.status);
      if (!nextStatus) {
        return { previousTask };
      }

      let nextAssignee = previousTask.assignee;
      if (
        previousTask.status === TaskStatus.Open &&
        previousTask.assignee === null
      ) {
        const currentMember =
          members.find((member) => member.id === currentUserId) ?? null;
        if (currentMember) {
          nextAssignee = currentMember;
        }
      }

      queryClient.setQueryData<Array<Task>>(queryKey, (current) => {
        if (!current) {
          return current;
        }

        return current.map((task) => {
          if (task.id !== taskId) {
            return task;
          }

          return {
            ...task,
            status: nextStatus,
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
        queryClient.setQueryData<Array<Task>>(queryKey, (current) =>
          current
            ? current.map((task) =>
                task.id === variables.taskId ? previousTask : task,
              )
            : current,
        );
      }

      onAdvanceError?.(error, variables);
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
