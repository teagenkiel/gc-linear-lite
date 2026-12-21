import "server-only";

import { z } from "zod";

import { isTaskFiltersEmpty } from "@/lib/filters/specs";
import {
  taskAssigneeFilterValueSchema,
  taskFiltersSchema,
  taskPointsFilterValueSchema,
} from "@/lib/schemas/filter";
import { taskPrioritySchema, taskTypeSchema } from "@/lib/schemas/task";
import type { TaskFilters } from "@/lib/types/filter";
import type { SavedView } from "@/lib/types/saved-view";
import { db } from "@/server/db";
import type {
  Prisma,
  SavedView as PrismaSavedView,
} from "@/server/generated/prisma/client";

const rawFilterRecordSchema = z.record(z.string(), z.unknown());

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function filterValidItems<T>(raw: unknown, itemSchema: z.ZodType<T>): Array<T> {
  if (!Array.isArray(raw)) {
    return [];
  }

  const valid: Array<T> = [];
  for (const item of raw) {
    const parsed = itemSchema.safeParse(item);
    if (parsed.success) {
      valid.push(parsed.data);
    }
  }

  return valid;
}

function parseStoredFilters(raw: Prisma.JsonValue): TaskFilters | null {
  const full = taskFiltersSchema.safeParse(raw);
  if (full.success) {
    return isTaskFiltersEmpty(full.data) ? null : full.data;
  }

  const recordResult = rawFilterRecordSchema.safeParse(raw);
  if (!recordResult.success) {
    return null;
  }

  const record = recordResult.data;
  const recovered: TaskFilters = {
    assignee: filterValidItems(record.assignee, taskAssigneeFilterValueSchema),
    priority: filterValidItems(record.priority, taskPrioritySchema),
    points: filterValidItems(record.points, taskPointsFilterValueSchema),
    type: filterValidItems(record.type, taskTypeSchema),
  };

  return isTaskFiltersEmpty(recovered) ? null : recovered;
}

function toSavedView(record: PrismaSavedView): SavedView | null {
  const filters = parseStoredFilters(record.filters);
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
