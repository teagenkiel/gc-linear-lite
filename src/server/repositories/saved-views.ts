import "server-only";

import { parseStoredTaskFilters } from "@/lib/saved-views/filters";
import type { TaskFilters } from "@/lib/types/filter";
import type { SavedView } from "@/lib/types/saved-view";
import { hasErrorCode } from "@/lib/utils";
import { db } from "@/server/db";
import type { SavedView as PrismaSavedView } from "@/server/generated/prisma/client";

const PRISMA_UNIQUE_CONSTRAINT_CODE = "P2002";

function toSavedView(record: PrismaSavedView): SavedView | null {
  const filters = parseStoredTaskFilters(record.filters);
  if (!filters) {
    return null;
  }

  return {
    id: record.id,
    userId: record.userId,
    teamId: record.teamId,
    name: record.name,
    filters,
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

  const views: Array<SavedView> = [];
  for (const record of records) {
    const view = toSavedView(record);
    if (view) {
      views.push(view);
    }
  }

  return views;
}

export async function findSavedViewById(
  viewId: string,
): Promise<{ id: string; userId: string } | null> {
  return db.savedView.findUnique({
    where: { id: viewId },
    select: {
      id: true,
      userId: true,
    },
  });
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

    const savedView = toSavedView(created);
    if (!savedView) {
      throw new Error("Created saved view failed filter validation.");
    }

    return { ok: true, savedView };
  } catch (error) {
    if (hasErrorCode(error, PRISMA_UNIQUE_CONSTRAINT_CODE)) {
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
