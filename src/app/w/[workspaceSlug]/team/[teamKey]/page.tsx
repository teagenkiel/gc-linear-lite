import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";

import { TeamTasksView } from "@/components/views/TeamTasksView";
import { getCurrentUser } from "@/server/services/auth";
import { getTeamForUserByKey, getTeamMembers } from "@/server/services/teams";
import { listKnownUsers } from "@/server/services/users";
import { getWorkspaceBySlug } from "@/server/services/workspaces";

export const dynamic = "force-dynamic";

type TeamPageProps = {
  params: Promise<{
    workspaceSlug: string;
    teamKey: string;
  }>;
};

export async function generateMetadata({
  params,
}: TeamPageProps): Promise<Metadata> {
  const { workspaceSlug, teamKey } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { title: "Spectral" };
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    return { title: "Not found — Spectral" };
  }

  const team = await getTeamForUserByKey(workspace.id, teamKey, currentUser.id);
  if (!team) {
    return { title: "Not found — Spectral" };
  }

  return {
    title: `${team.name} (${team.key}) — Spectral`,
  };
}

export default async function TeamPage({
  params,
}: TeamPageProps): Promise<ReactNode> {
  const { workspaceSlug, teamKey } = await params;

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/sign-in");
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    notFound();
  }

  const team = await getTeamForUserByKey(workspace.id, teamKey, currentUser.id);
  if (!team) {
    notFound();
  }

  const canonicalKey = team.key.toLowerCase();
  if (teamKey !== canonicalKey) {
    redirect(`/w/${workspace.slug}/team/${canonicalKey}`);
  }

  const [members, knownUsers] = await Promise.all([
    getTeamMembers(team.id),
    listKnownUsers(),
  ]);

  return (
    <Suspense>
      <TeamTasksView
        team={{ id: team.id, name: team.name, key: team.key }}
        members={members}
        knownUsers={knownUsers}
        currentUserId={currentUser.id}
      />
    </Suspense>
  );
}
