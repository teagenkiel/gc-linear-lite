import { skipToken, useQuery } from "@tanstack/react-query";

import { savedViewKeys } from "@/lib/saved-views/query-keys";
import { apiErrorResponseSchema } from "@/lib/schemas/api";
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
    let message = "Failed to load saved views.";
    try {
      const parsed = apiErrorResponseSchema.safeParse(await response.json());
      if (parsed.success && parsed.data.error) {
        message = parsed.data.error;
      }
    } catch {
      // Fall back to default message when response is not JSON.
    }
    throw new Error(message);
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
