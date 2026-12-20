import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";

import { TeamMembershipButton } from "@/components/team-membership-button";
import { getCurrentUser } from "@/server/services/auth";
import { getTeamForUserByKey } from "@/server/services/teams";
import { getWorkspaceBySlug } from "@/server/services/workspaces";

export const dynamic = "force-dynamic";

interface TeamPageProps {
  params: Promise<{
    workspaceSlug: string;
    teamKey: string;
  }>;
}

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

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-border bg-surface px-xl py-lg flex items-center justify-between border-b">
        <div className="space-y-xs min-w-0">
          <div className="gap-sm flex items-center">
            <span className="bg-surface-muted px-xs text-mono-sm text-text-secondary rounded-sm py-0.5 font-mono">
              {team.key}
            </span>
            <h1 className="text-headline-lg text-on-surface truncate">
              {team.name}
            </h1>
          </div>
          <p className="text-caption text-text-secondary">
            {team.isMember
              ? "You are a member of this team."
              : "Not a member — you can still view this team and contribute to its tasks."}
          </p>
        </div>

        <TeamMembershipButton
          teamId={team.id}
          teamName={team.name}
          isMember={team.isMember}
        />
      </header>

      <main className="px-xl py-xl flex-1">
        <section className="space-y-sm max-w-prose-max border-border bg-surface p-xl rounded-lg border">
          <h2 className="text-headline-md text-on-surface">Tasks</h2>
          <p className="text-body-md text-text-secondary">
            Tasks for {team.name} will appear here next. Task creation and
            editing arrive in Chunk 2, followed by the backlog and team grids in
            Chunk 3.
          </p>
        </section>
      </main>
    </div>
  );
}
