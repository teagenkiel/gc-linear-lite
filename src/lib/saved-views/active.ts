import { areTaskFiltersEqual, isTaskFiltersEmpty } from "@/lib/filters/specs";
import type { TaskFilters } from "@/lib/types/filter";
import type { ActiveSavedViewState, SavedView } from "@/lib/types/saved-view";

export function resolveActiveSavedView(
  filters: TaskFilters,
  savedViews: ReadonlyArray<SavedView>,
): ActiveSavedViewState {
  if (isTaskFiltersEmpty(filters)) {
    return { kind: "all" };
  }

  const matched = savedViews.find((view) =>
    areTaskFiltersEqual(filters, view.filters),
  );
  if (matched) {
    return { kind: "saved", view: matched };
  }

  return { kind: "custom" };
}
