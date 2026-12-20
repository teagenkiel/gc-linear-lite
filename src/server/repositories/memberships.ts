import "server-only";

import type { Membership } from "@/lib/domain";
import { db } from "@/server/db";
import type { Membership as PrismaMembership } from "@/server/generated/prisma/client";

function toMembership(record: PrismaMembership): Membership {
  return {
    id: record.id,
    userId: record.userId,
    teamId: record.teamId,
    createdAt: record.createdAt,
  };
}

export async function createMembership(
  userId: string,
  teamId: string,
): Promise<Membership> {
  const record = await db.membership.upsert({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
    create: {
      userId,
      teamId,
    },
    update: {},
  });

  return toMembership(record);
}

export async function deleteMembership(
  userId: string,
  teamId: string,
): Promise<void> {
  await db.membership.deleteMany({
    where: {
      userId,
      teamId,
    },
  });
}
