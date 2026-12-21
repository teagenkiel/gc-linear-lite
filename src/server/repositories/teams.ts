import "server-only";

import type { Team, TeamMember, TeamWithMembership } from "@/lib/types/team";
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
      teamMemberships: {
        where: { userId },
        select: { id: true },
      },
    },
  });

  return records.map((record) => ({
    ...toTeam(record),
    isMember: record.teamMemberships.length > 0,
  }));
}

export async function findTeamByWorkspaceAndKey(
  workspaceId: string,
  teamKey: string,
  userId: string,
): Promise<TeamWithMembership | null> {
  const normalizedKey = teamKey.toUpperCase();
  const record = await db.team.findUnique({
    where: {
      workspaceId_key: {
        workspaceId,
        key: normalizedKey,
      },
    },
    include: {
      teamMemberships: {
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
    isMember: record.teamMemberships.length > 0,
  };
}

export async function listTeamMembers(
  teamId: string,
): Promise<Array<TeamMember>> {
  const memberships = await db.teamMembership.findMany({
    where: { teamId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: [{ user: { name: "asc" } }, { user: { id: "asc" } }],
  });

  return memberships.map((membership) => ({
    id: membership.user.id,
    name: membership.user.name,
    avatarUrl: membership.user.avatarUrl,
  }));
}

export async function isUserMemberOfTeam(
  teamId: string,
  userId: string,
): Promise<boolean> {
  const membership = await db.teamMembership.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
    select: { id: true },
  });

  return membership !== null;
}
