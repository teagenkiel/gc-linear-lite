import { useMutation, useQueryClient } from "@tanstack/react-query";

import { advanceTaskStatusAction } from "@/app/actions/tasks";
import { taskKeys } from "@/lib/tasks/query-keys";
import { getForwardTransition } from "@/lib/tasks/transitions";
import type { Task, TaskAssignee, TaskStatus } from "@/lib/types/task";

export type AdvanceTaskStatusVariables = {
  taskId: string;
  fromStatus: TaskStatus;
};

type UseAdvanceTaskStatusOptions = {
  teamId: string | null;
  currentUser: TaskAssignee;
  isCurrentUserMember: boolean;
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
  currentUser,
  isCurrentUserMember,
  onAdvanceError,
}: UseAdvanceTaskStatusOptions) {
  const queryClient = useQueryClient();
  const queryKey = taskKeys.list(teamId ?? "");

  return useMutation<
    Task,
    Error,
    AdvanceTaskStatusVariables,
    AdvanceTaskStatusContext
  >({
    mutationFn: async ({ taskId, fromStatus }) => {
      const result = await advanceTaskStatusAction(taskId, fromStatus);
      if (!result.ok) {
        throw new Error(result.error);
      }
      return result.task;
    },
    onMutate: async ({ taskId }) => {
      if (!teamId) {
        return { previousTask: undefined };
      }

      await queryClient.cancelQueries({ queryKey });

      const existingTasks = queryClient.getQueryData<Array<Task>>(queryKey);
      const previousTask = existingTasks?.find((task) => task.id === taskId);

      if (!previousTask) {
        return { previousTask: undefined };
      }

      const transition = getForwardTransition(previousTask, {
        actorId: currentUser.id,
        actorIsMember: isCurrentUserMember,
      });

      if (!transition.ok) {
        return { previousTask };
      }

      const nextAssignee = transition.assignsActor
        ? currentUser
        : previousTask.assignee;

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
            status: transition.nextStatus,
            assignee: nextAssignee,
            updatedAt: new Date().toISOString(),
          };
        });
      });

      return { previousTask };
    },
    onError: (error, variables, context) => {
      const previousTask = context?.previousTask;
      if (previousTask && teamId) {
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
      if (!updatedTask || !teamId) {
        return;
      }

      const existing = queryClient.getQueryData<Array<Task>>(queryKey);
      if (!existing) {
        void queryClient.invalidateQueries({ queryKey });
        return;
      }

      queryClient.setQueryData<Array<Task>>(
        queryKey,
        existing.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        ),
      );
    },
  });
}
