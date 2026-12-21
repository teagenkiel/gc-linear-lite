import { areTaskFiltersEqual, isTaskFiltersEmpty } from "@/lib/filters/specs";
import type { TaskFilters } from "@/lib/types/filter";
import type { ActiveSavedViewState, SavedView } from "@/lib/types/saved-view";

export function resolveActiveSavedView(
  filters: TaskFilters,
  savedViews: ReadonlyArray<SavedView> | undefined,
): ActiveSavedViewState | null {
  if (isTaskFiltersEmpty(filters)) {
    return { kind: "all" };
  }

  if (savedViews === undefined) {
    return null;
  }

  const matched = savedViews.find((view) =>
    areTaskFiltersEqual(filters, view.filters),
  );
  if (matched) {
    return { kind: "saved", view: matched };
  }

  return { kind: "custom" };
}

export function getSavedViewTriggerLabel(
  activeState: ActiveSavedViewState | null,
  isLoading: boolean,
): string {
  if (activeState === null) {
    return isLoading ? "Loading view…" : "Views";
  }

  switch (activeState.kind) {
    case "all":
      return "All tasks";
    case "saved":
      return activeState.view.name;
    case "custom":
      return "Custom";
  }
}
