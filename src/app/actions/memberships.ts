"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getCurrentUser } from "@/server/services/auth";
import { joinTeam, leaveTeam } from "@/server/services/memberships";

export type MembershipActionResult =
  | { ok: true; teamId: string; isMember: boolean }
  | { ok: false; error: string };

const teamIdSchema = z.string().trim().min(1, "Team is required.");

export async function joinTeamAction(
  teamId: string,
): Promise<MembershipActionResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false, error: "Sign in to join a team." };
  }

  const parsed = teamIdSchema.safeParse(teamId);
  if (!parsed.success) {
    return { ok: false, error: "Invalid team." };
  }

  try {
    await joinTeam(currentUser.id, parsed.data);
  } catch {
    return { ok: false, error: "Could not join team. Please try again." };
  }

  revalidatePath("/w/[workspaceSlug]", "layout");
  return { ok: true, teamId: parsed.data, isMember: true };
}

export async function leaveTeamAction(
  teamId: string,
): Promise<MembershipActionResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false, error: "Sign in to leave a team." };
  }

  const parsed = teamIdSchema.safeParse(teamId);
  if (!parsed.success) {
    return { ok: false, error: "Invalid team." };
  }

  try {
    await leaveTeam(currentUser.id, parsed.data);
  } catch {
    return { ok: false, error: "Could not leave team. Please try again." };
  }

  revalidatePath("/w/[workspaceSlug]", "layout");
  return { ok: true, teamId: parsed.data, isMember: false };
}
