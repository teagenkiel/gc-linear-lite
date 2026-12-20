import "server-only";

import type { Team, TeamMember, TeamWithMembership } from "@/lib/types/team";
import {
  findTeamByWorkspaceAndKey,
  listTeamMembers,
  listWorkspaceTeamsForUser,
} from "@/server/repositories/teams";

export async function getWorkspaceTeamsForUser(
  workspaceId: string,
  userId: string,
): Promise<Array<TeamWithMembership>> {
  return listWorkspaceTeamsForUser(workspaceId, userId);
}

export async function getTeamForUserByKey(
  workspaceId: string,
  teamKey: string,
  userId: string,
): Promise<TeamWithMembership | null> {
  return findTeamByWorkspaceAndKey(workspaceId, teamKey, userId);
}

export async function getLandingTeamForUser(
  workspaceId: string,
  userId: string,
): Promise<Team | null> {
  const teams = await listWorkspaceTeamsForUser(workspaceId, userId);
  const firstJoined = teams.find((team) => team.isMember);

  return firstJoined ?? teams.at(0) ?? null;
}

export async function getTeamMembers(
  teamId: string,
): Promise<Array<TeamMember>> {
  return listTeamMembers(teamId);
}
