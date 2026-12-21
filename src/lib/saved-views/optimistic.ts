import type { SavedView } from "@/lib/types/saved-view";

const OPTIMISTIC_SAVED_VIEW_ID_PREFIX = "optimistic-view-";

export function createOptimisticSavedViewId(): string {
  return `${OPTIMISTIC_SAVED_VIEW_ID_PREFIX}${crypto.randomUUID()}`;
}

export function isOptimisticSavedView(view: Pick<SavedView, "id">): boolean {
  return view.id.startsWith(OPTIMISTIC_SAVED_VIEW_ID_PREFIX);
}
