import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteSavedViewAction } from "@/app/actions/saved-views";
import { savedViewKeys } from "@/lib/saved-views/query-keys";
import type { SavedView } from "@/lib/types/saved-view";

export type DeleteSavedViewVariables = {
  viewId: string;
  viewName: string;
};

type UseDeleteSavedViewOptions = {
  teamId: string;
  onDeleteError?: (error: Error, variables: DeleteSavedViewVariables) => void;
};

type DeleteSavedViewContext = {
  removedView: SavedView | undefined;
  removedIndex: number;
};

export function useDeleteSavedView({
  teamId,
  onDeleteError,
}: UseDeleteSavedViewOptions) {
  const queryClient = useQueryClient();
  const queryKey = savedViewKeys.list(teamId);

  return useMutation<
    string,
    Error,
    DeleteSavedViewVariables,
    DeleteSavedViewContext
  >({
    mutationFn: async ({ viewId }) => {
      const result = await deleteSavedViewAction(viewId);
      if (!result.ok) {
        throw new Error(result.error);
      }
      return result.deletedId;
    },
    onMutate: async ({ viewId }) => {
      await queryClient.cancelQueries({ queryKey });

      const existingViews =
        queryClient.getQueryData<Array<SavedView>>(queryKey);
      const removedIndex = existingViews
        ? existingViews.findIndex((view) => view.id === viewId)
        : -1;
      const removedView =
        removedIndex >= 0 ? existingViews?.[removedIndex] : undefined;

      queryClient.setQueryData<Array<SavedView>>(queryKey, (current) =>
        current ? current.filter((view) => view.id !== viewId) : current,
      );

      return { removedView, removedIndex };
    },
    onError: (error, variables, context) => {
      if (context?.removedView) {
        const restoredView = context.removedView;
        const restoreIndex = context.removedIndex;

        queryClient.setQueryData<Array<SavedView>>(queryKey, (current) => {
          const list = current ?? [];
          if (list.some((view) => view.id === restoredView.id)) {
            return list;
          }

          const clampedIndex = Math.max(0, Math.min(restoreIndex, list.length));
          return [
            ...list.slice(0, clampedIndex),
            restoredView,
            ...list.slice(clampedIndex),
          ];
        });
      }

      onDeleteError?.(error, variables);
    },
    onSettled: (deletedId) => {
      if (!deletedId) {
        return;
      }

      queryClient.setQueryData<Array<SavedView>>(queryKey, (current) =>
        current ? current.filter((view) => view.id !== deletedId) : current,
      );
    },
  });
}
