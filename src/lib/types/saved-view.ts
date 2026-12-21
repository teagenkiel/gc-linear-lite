import type { TaskFilters } from "@/lib/types/filter";

export type SavedView = {
  id: string;
  userId: string;
  teamId: string;
  name: string;
  filters: TaskFilters;
  createdAt: string;
};

export type ActiveSavedViewState =
  { kind: "all" } | { kind: "saved"; view: SavedView } | { kind: "custom" };
