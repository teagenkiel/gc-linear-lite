import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createSavedViewAction } from "@/app/actions/saved-views";
import { createOptimisticSavedViewId } from "@/lib/saved-views/optimistic";
import { savedViewKeys } from "@/lib/saved-views/query-keys";
import type { TaskFilters } from "@/lib/types/filter";
import type { SavedView } from "@/lib/types/saved-view";

export type CreateSavedViewVariables = {
  name: string;
  filters: TaskFilters;
};

type UseCreateSavedViewOptions = {
  teamId: string;
  currentUserId: string;
};

type CreateSavedViewContext = {
  optimisticId: string;
  hadExistingList: boolean;
};

export function useCreateSavedView({
  teamId,
  currentUserId,
}: UseCreateSavedViewOptions) {
  const queryClient = useQueryClient();
  const queryKey = savedViewKeys.list(teamId);

  return useMutation<
    SavedView,
    Error,
    CreateSavedViewVariables,
    CreateSavedViewContext
  >({
    mutationFn: async (input) => {
      const result = await createSavedViewAction(teamId, input);
      if (!result.ok) {
        throw new Error(result.error);
      }
      return result.savedView;
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });

      const existingViews =
        queryClient.getQueryData<Array<SavedView>>(queryKey);
      const hadExistingList = existingViews !== undefined;
      const optimisticId = createOptimisticSavedViewId();

      const optimisticView: SavedView = {
        id: optimisticId,
        userId: currentUserId,
        teamId,
        name: input.name.trim(),
        filters: input.filters,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData<Array<SavedView>>(queryKey, (current) => [
        ...(current ?? []),
        optimisticView,
      ]);

      return { optimisticId, hadExistingList };
    },
    onError: (_error, _input, context) => {
      if (!context) {
        return;
      }

      queryClient.setQueryData<Array<SavedView>>(queryKey, (current) =>
        current
          ? current.filter((view) => view.id !== context.optimisticId)
          : current,
      );
    },
    onSettled: (createdView, _error, _input, context) => {
      if (createdView) {
        queryClient.setQueryData<Array<SavedView>>(queryKey, (current) => {
          const withoutDuplicate = (current ?? []).filter(
            (view) => view.id !== createdView.id,
          );
          const hasOptimistic = withoutDuplicate.some(
            (view) => view.id === context?.optimisticId,
          );

          return hasOptimistic
            ? withoutDuplicate.map((view) =>
                view.id === context?.optimisticId ? createdView : view,
              )
            : [...withoutDuplicate, createdView];
        });
      }

      if (!context?.hadExistingList) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
