import "server-only";

import type { User } from "@/lib/types/user";
import { db } from "@/server/db";
import type { User as PrismaUser } from "@/server/generated/prisma/client";

function toUser(record: PrismaUser): User {
  return {
    id: record.id,
    name: record.name,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function findFirstUser(): Promise<User | null> {
  const record = await db.user.findFirst({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  return record ? toUser(record) : null;
}
