import "server-only";

import { taskFiltersSchema } from "@/lib/schemas/filter";
import type { TaskFilters } from "@/lib/types/filter";
import { EMPTY_TASK_FILTERS } from "@/lib/types/filter";
import type { SavedView } from "@/lib/types/saved-view";
import { db } from "@/server/db";
import type {
  Prisma,
  SavedView as PrismaSavedView,
} from "@/server/generated/prisma/client";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function parseStoredFilters(raw: Prisma.JsonValue): TaskFilters {
  const parsed = taskFiltersSchema.safeParse(raw);
  return parsed.success ? parsed.data : EMPTY_TASK_FILTERS;
}

function toSavedView(record: PrismaSavedView): SavedView {
  return {
    id: record.id,
    userId: record.userId,
    teamId: record.teamId,
    name: record.name,
    filters: parseStoredFilters(record.filters),
    createdAt: record.createdAt.toISOString(),
  };
}

export async function listSavedViewsByUserAndTeam(
  userId: string,
  teamId: string,
): Promise<Array<SavedView>> {
  const records = await db.savedView.findMany({
    where: {
      userId,
      teamId,
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  return records.map(toSavedView);
}

export async function findSavedViewById(
  viewId: string,
): Promise<SavedView | null> {
  const record = await db.savedView.findUnique({
    where: { id: viewId },
  });

  return record ? toSavedView(record) : null;
}

export type CreateSavedViewRecordInput = {
  userId: string;
  teamId: string;
  name: string;
  filters: TaskFilters;
};

export type CreateSavedViewRecordResult =
  { ok: true; savedView: SavedView } | { ok: false; code: "DUPLICATE_NAME" };

export async function createSavedViewRecord(
  input: CreateSavedViewRecordInput,
): Promise<CreateSavedViewRecordResult> {
  try {
    const created = await db.savedView.create({
      data: {
        userId: input.userId,
        teamId: input.teamId,
        name: input.name,
        filters: input.filters,
      },
    });

    return { ok: true, savedView: toSavedView(created) };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { ok: false, code: "DUPLICATE_NAME" };
    }
    throw error;
  }
}

export async function deleteSavedViewRecord(viewId: string): Promise<boolean> {
  const result = await db.savedView.deleteMany({
    where: { id: viewId },
  });

  return result.count > 0;
}
