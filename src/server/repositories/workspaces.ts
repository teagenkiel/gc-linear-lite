import "server-only";

import type { Workspace } from "@/lib/types/workspace";
import { db } from "@/server/db";
import type { Workspace as PrismaWorkspace } from "@/server/generated/prisma/client";

function toWorkspace(record: PrismaWorkspace): Workspace {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function findDefaultWorkspace(): Promise<Workspace | null> {
  const record = await db.workspace.findFirst({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  return record ? toWorkspace(record) : null;
}

export async function findWorkspaceBySlug(
  slug: string,
): Promise<Workspace | null> {
  const record = await db.workspace.findUnique({
    where: { slug },
  });

  return record ? toWorkspace(record) : null;
}
