import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getCurrentUser } from "@/server/services/auth";
import { getLandingTeamForUser } from "@/server/services/teams";
import { getWorkspaceBySlug } from "@/server/services/workspaces";

export const dynamic = "force-dynamic";

interface WorkspacePageProps {
  params: Promise<{ workspaceSlug: string }>;
}

export default async function WorkspacePage({
  params,
}: WorkspacePageProps): Promise<ReactNode> {
  const { workspaceSlug } = await params;

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/sign-in");
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    notFound();
  }

  const landingTeam = await getLandingTeamForUser(workspace.id, currentUser.id);
  if (landingTeam) {
    redirect(`/w/${workspace.slug}/team/${landingTeam.key.toLowerCase()}`);
  }

  return (
    <main className="px-xl py-2xl">
      <section className="space-y-sm max-w-prose-max border-border bg-surface p-xl rounded-lg border">
        <h1 className="text-headline-md text-on-surface">{workspace.name}</h1>
        <p className="text-body-md text-text-secondary">
          This workspace has no teams yet. Run{" "}
          <code className="text-mono-sm text-on-surface font-mono">
            pnpm db:seed
          </code>{" "}
          to seed a team.
        </p>
      </section>
    </main>
  );
}
