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

      if (!context.hadExistingList) {
        queryClient.setQueryData<Array<SavedView> | undefined>(
          queryKey,
          undefined,
        );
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
          const list = current ?? [];
          let replaced = false;
          const next = list
            .filter((view) => view.id !== createdView.id)
            .map((view) => {
              if (view.id === context?.optimisticId) {
                replaced = true;
                return createdView;
              }
              return view;
            });

          return replaced ? next : [...next, createdView];
        });
      }

      if (!context?.hadExistingList) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
