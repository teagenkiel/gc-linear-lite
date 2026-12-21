import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";

import { DialogProvider } from "@/providers/DialogProvider";
import { ShortcutRegistryProvider } from "@/providers/ShortcutRegistryProvider";
import { TaskQuickViewProvider } from "@/providers/TaskQuickViewProvider";
import { AppSidebar } from "@/components/views/AppSidebar";
import { getCurrentUser } from "@/server/services/auth";
import { getWorkspaceTeamsForUser } from "@/server/services/teams";
import { getWorkspaceBySlug } from "@/server/services/workspaces";

type WorkspaceLayoutProps = {
  children: ReactNode;
  params: Promise<{ workspaceSlug: string }>;
};

export default async function WorkspaceLayout({
  children,
  params,
}: WorkspaceLayoutProps): Promise<ReactNode> {
  const { workspaceSlug } = await params;

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/sign-in");
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    notFound();
  }

  const teams = await getWorkspaceTeamsForUser(workspace.id, currentUser.id);

  return (
    <ShortcutRegistryProvider>
      <DialogProvider>
        <TaskQuickViewProvider>
          <div className="bg-canvas flex min-h-screen">
            <AppSidebar
              workspace={workspace}
              teams={teams}
              currentUser={currentUser}
            />
            <div className="min-w-0 flex-1">{children}</div>
          </div>
        </TaskQuickViewProvider>
      </DialogProvider>
    </ShortcutRegistryProvider>
  );
}
