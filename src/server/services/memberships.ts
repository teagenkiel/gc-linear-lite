import "server-only";

import type { Membership } from "@/lib/domain";
import {
  createMembership,
  deleteMembership,
} from "@/server/repositories/memberships";
import { findTeamById } from "@/server/repositories/teams";

export async function joinTeam(
  userId: string,
  teamId: string,
): Promise<Membership> {
  const team = await findTeamById(teamId);
  if (!team) {
    throw new Error("Team not found");
  }

  return createMembership(userId, teamId);
}

export async function leaveTeam(userId: string, teamId: string): Promise<void> {
  const team = await findTeamById(teamId);
  if (!team) {
    throw new Error("Team not found");
  }

  await deleteMembership(userId, teamId);
}
