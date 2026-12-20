import "server-only";

import type { Team, TeamWithMembership } from "@/lib/domain";
import { db } from "@/server/db";
import type { Team as PrismaTeam } from "@/server/generated/prisma/client";

function toTeam(record: PrismaTeam): Team {
  return {
    id: record.id,
    workspaceId: record.workspaceId,
    name: record.name,
    key: record.key,
    nextTaskNumber: record.nextTaskNumber,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function findTeamById(teamId: string): Promise<Team | null> {
  const record = await db.team.findUnique({
    where: { id: teamId },
  });

  return record ? toTeam(record) : null;
}

export async function listWorkspaceTeamsForUser(
  workspaceId: string,
  userId: string,
): Promise<Array<TeamWithMembership>> {
  const records = await db.team.findMany({
    where: { workspaceId },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    include: {
      memberships: {
        where: { userId },
        select: { id: true },
      },
    },
  });

  return records.map((record) => ({
    ...toTeam(record),
    isMember: record.memberships.length > 0,
  }));
}

export async function findTeamByWorkspaceAndKey(
  workspaceId: string,
  teamKey: string,
  userId: string,
): Promise<TeamWithMembership | null> {
  const record = await db.team.findFirst({
    where: {
      workspaceId,
      key: {
        equals: teamKey,
        mode: "insensitive",
      },
    },
    include: {
      memberships: {
        where: { userId },
        select: { id: true },
      },
    },
  });

  if (!record) {
    return null;
  }

  return {
    ...toTeam(record),
    isMember: record.memberships.length > 0,
  };
}
