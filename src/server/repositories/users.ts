import "server-only";

import type { User } from "@/lib/types/user";
import { db } from "@/server/db";
import type { User as PrismaUser } from "@/server/generated/prisma/client";

function toUser(record: PrismaUser): User {
  return {
    id: record.id,
    name: record.name,
    avatarUrl: record.avatarUrl,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function findUserById(id: string): Promise<User | null> {
  const record = await db.user.findUnique({
    where: { id },
  });

  return record ? toUser(record) : null;
}

export async function listUsers(): Promise<Array<User>> {
  const records = await db.user.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });

  return records.map(toUser);
}
