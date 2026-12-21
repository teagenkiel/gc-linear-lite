import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createTaskAction } from "@/app/actions/tasks";
import type { CreateTaskInput } from "@/lib/schemas/task";
import { normalizeTaskDescription } from "@/lib/schemas/task";
import { createOptimisticTaskId } from "@/lib/tasks/optimistic";
import { taskKeys } from "@/lib/tasks/query-keys";
import type { Task } from "@/lib/types/task";
import { TaskStatus, TaskType } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";

type UseCreateTaskOptions = {
  teamId: string;
  teamKey: string;
  currentUserId: string;
  members: ReadonlyArray<TeamMember>;
};

type CreateTaskContext = {
  optimisticId: string;
  hadExistingList: boolean;
};

export function useCreateTask({
  teamId,
  teamKey,
  currentUserId,
  members,
}: UseCreateTaskOptions) {
  const queryClient = useQueryClient();
  const queryKey = taskKeys.list(teamId);

  return useMutation<Task, Error, CreateTaskInput, CreateTaskContext>({
    mutationFn: async (input) => {
      const result = await createTaskAction(teamId, input);
      if (!result.ok) {
        throw new Error(result.error);
      }
      return result.task;
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });

      const existingTasks = queryClient.getQueryData<Array<Task>>(queryKey);
      const hadExistingList = existingTasks !== undefined;
      const highestNumber = existingTasks?.[0]?.number ?? 0;
      const optimisticId = createOptimisticTaskId();
      const now = new Date().toISOString();
      const assignee = input.assigneeId
        ? (members.find((member) => member.id === input.assigneeId) ?? null)
        : null;

      const optimisticTask: Task = {
        id: optimisticId,
        teamId,
        number: highestNumber + 1,
        identifier: `${teamKey}-…`,
        title: input.title.trim(),
        description: normalizeTaskDescription(input.description),
        status: TaskStatus.Open,
        priority: input.priority,
        type: input.type ?? TaskType.Feature,
        points: input.points,
        assignee,
        creatorId: currentUserId,
        createdAt: now,
        updatedAt: now,
      };

      queryClient.setQueryData<Array<Task>>(queryKey, (current) => [
        optimisticTask,
        ...(current ?? []),
      ]);

      return { optimisticId, hadExistingList };
    },
    onError: (_error, _input, context) => {
      if (!context) {
        return;
      }

      if (!context.hadExistingList) {
        queryClient.setQueryData<Array<Task> | undefined>(queryKey, undefined);
        return;
      }

      queryClient.setQueryData<Array<Task>>(queryKey, (current) =>
        current
          ? current.filter((task) => task.id !== context.optimisticId)
          : current,
      );
    },
    onSettled: (createdTask, _error, _input, context) => {
      if (createdTask) {
        queryClient.setQueryData<Array<Task>>(queryKey, (current) => {
          const list = current ?? [];
          const withoutDuplicate = list.filter(
            (task) =>
              task.id !== createdTask.id && task.id !== context?.optimisticId,
          );
          return [createdTask, ...withoutDuplicate].toSorted(
            (a, b) => b.number - a.number,
          );
        });
      }

      if (!context?.hadExistingList) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
