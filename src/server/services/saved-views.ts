import "server-only";

import { areTaskFiltersEqual, isTaskFiltersEmpty } from "@/lib/filters/specs";
import type { CreateSavedViewInput } from "@/lib/schemas/saved-view";
import {
  createSavedViewSchema,
  deleteSavedViewSchema,
} from "@/lib/schemas/saved-view";
import type { TaskFilters } from "@/lib/types/filter";
import type { SavedView } from "@/lib/types/saved-view";
import {
  createSavedViewRecord,
  deleteSavedViewRecord,
  findSavedViewById,
  listSavedViewsByUserAndTeam,
} from "@/server/repositories/saved-views";
import { findTeamById } from "@/server/repositories/teams";

export type CreateSavedViewResult =
  { ok: true; savedView: SavedView } | { ok: false; error: string };

export type DeleteSavedViewResult =
  { ok: true; deletedId: string } | { ok: false; error: string };

const DUPLICATE_VIEW_NAME_ERROR = "A view with that name already exists.";

function deduplicateTaskFilters(filters: TaskFilters): TaskFilters {
  return {
    assignee: Array.from(new Set(filters.assignee)),
    priority: Array.from(new Set(filters.priority)),
    points: Array.from(new Set(filters.points)),
    type: Array.from(new Set(filters.type)),
  };
}

export async function listSavedViews(
  userId: string,
  teamId: string,
): Promise<Array<SavedView> | null> {
  const team = await findTeamById(teamId);
  if (!team) {
    return null;
  }

  return listSavedViewsByUserAndTeam(userId, team.id);
}

export async function createSavedView(
  userId: string,
  teamId: string,
  input: CreateSavedViewInput,
): Promise<CreateSavedViewResult> {
  const parsed = createSavedViewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the view details.",
    };
  }

  const filters = deduplicateTaskFilters(parsed.data.filters);
  if (isTaskFiltersEmpty(filters)) {
    return {
      ok: false,
      error: "Select at least one filter before saving a view.",
    };
  }

  const team = await findTeamById(teamId);
  if (!team) {
    return { ok: false, error: "Team not found." };
  }

  const existingViews = await listSavedViewsByUserAndTeam(userId, team.id);

  if (existingViews.some((view) => view.name === parsed.data.name)) {
    return {
      ok: false,
      error: DUPLICATE_VIEW_NAME_ERROR,
    };
  }

  if (
    existingViews.some((view) => areTaskFiltersEqual(view.filters, filters))
  ) {
    return {
      ok: false,
      error: "A view with these filters already exists.",
    };
  }

  const created = await createSavedViewRecord({
    userId,
    teamId: team.id,
    name: parsed.data.name,
    filters,
  });

  if (!created.ok) {
    return {
      ok: false,
      error: DUPLICATE_VIEW_NAME_ERROR,
    };
  }

  return { ok: true, savedView: created.savedView };
}

export async function deleteSavedView(
  userId: string,
  viewId: string,
): Promise<DeleteSavedViewResult> {
  const parsed = deleteSavedViewSchema.safeParse({ viewId });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Saved view is required.",
    };
  }

  const existing = await findSavedViewById(parsed.data.viewId);
  if (!existing || existing.userId !== userId) {
    return { ok: false, error: "Saved view not found." };
  }

  const deleted = await deleteSavedViewRecord(existing.id);
  if (!deleted) {
    return { ok: false, error: "Saved view not found." };
  }

  return { ok: true, deletedId: existing.id };
}
