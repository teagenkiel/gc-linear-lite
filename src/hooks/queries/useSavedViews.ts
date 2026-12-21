import { skipToken, useQuery } from "@tanstack/react-query";

import { savedViewKeys } from "@/lib/saved-views/query-keys";
import { readApiErrorMessage } from "@/lib/schemas/api";
import { listSavedViewsResponseSchema } from "@/lib/schemas/saved-view";
import type { SavedView } from "@/lib/types/saved-view";

async function fetchSavedViews(teamId: string): Promise<Array<SavedView>> {
  const response = await fetch(
    `/api/teams/${encodeURIComponent(teamId)}/saved-views`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await readApiErrorMessage(response, "Failed to load saved views."),
    );
  }

  const parsed = listSavedViewsResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error("Received an unexpected saved views response.");
  }

  return parsed.data.savedViews;
}

export function useSavedViews(teamId: string | null) {
  return useQuery({
    queryKey: savedViewKeys.list(teamId ?? ""),
    queryFn: teamId ? () => fetchSavedViews(teamId) : skipToken,
  });
}
