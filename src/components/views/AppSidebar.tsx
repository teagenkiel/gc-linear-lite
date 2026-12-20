"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";

import { signOutAction } from "@/app/actions/auth";
import { SpectralMark } from "@/components/primitives/SpectralMark";
import { UserAvatar } from "@/components/primitives/UserAvatar";
import { TaskQuickView } from "@/components/views/TaskQuickView";
import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import { TaskStatus } from "@/lib/types/task";
import type { TeamWithMembership } from "@/lib/types/team";
import type { User } from "@/lib/types/user";
import type { Workspace } from "@/lib/types/workspace";

type AppSidebarProps = {
  workspace: Workspace;
  teams: ReadonlyArray<TeamWithMembership>;
  currentUser: User;
};

export const AppSidebar: React.FC<AppSidebarProps> = ({
  workspace,
  teams,
  currentUser,
}) => {
  const pathname = usePathname();
  const {
    activeTeamId,
    isCurrentUserMember,
    isAdvancingTask,
    advanceError,
    activeTaskId,
    selectedTaskId,
    isPinned,
    clearSelection,
    editTask,
    advanceTask,
  } = useTaskQuickView();
  const { data: teamTasks } = useTeamTasks(activeTeamId);

  const activeTask =
    activeTaskId && teamTasks
      ? (teamTasks.find(
          (task) => task.id === activeTaskId && task.status !== TaskStatus.Done,
        ) ?? null)
      : null;
  const isShowingPinnedTask =
    isPinned && activeTask !== null && activeTask.id === selectedTaskId;

  const yourTeams = teams.filter((team) => team.isMember);
  const browseTeams = teams.filter((team) => !team.isMember);

  function getTeamHref(teamKey: string): string {
    return `/w/${workspace.slug}/team/${teamKey.toLowerCase()}`;
  }

  return (
    <aside className="w-sidebar-width border-border bg-surface text-on-surface sticky top-0 flex h-screen shrink-0 flex-col border-r">
      <div className="border-border px-md py-md flex items-center justify-between border-b">
        <Link
          href={`/w/${workspace.slug}`}
          className="gap-sm flex min-w-0 items-center rounded-md py-0.5"
        >
          <SpectralMark />
          <div className="min-w-0">
            <p className="text-title-sm text-on-surface truncate leading-tight">
              Spectral
            </p>
            <p className="text-caption text-text-secondary truncate leading-tight">
              {workspace.name}
            </p>
          </div>
        </Link>
      </div>

      {activeTask ? (
        <TaskQuickView
          task={activeTask}
          isPinned={isShowingPinnedTask}
          isCurrentUserMember={isCurrentUserMember}
          isAdvancing={isAdvancingTask}
          advanceError={
            advanceError?.taskId === activeTask.id ? advanceError.message : null
          }
          onClose={clearSelection}
          onEdit={editTask}
          onAdvance={advanceTask}
        />
      ) : (
        <nav
          aria-label="Workspace teams"
          className="space-y-lg p-md flex-1 overflow-y-auto"
        >
          <section aria-labelledby="your-teams-heading" className="space-y-xs">
            <h2
              id="your-teams-heading"
              className="px-sm text-label-sm text-text-secondary"
            >
              Your teams
            </h2>

            {yourTeams.length === 0 ? (
              <p className="px-sm py-xs text-caption text-text-secondary">
                No teams yet.
              </p>
            ) : (
              <ul role="list" className="space-y-xs">
                {yourTeams.map((team) => {
                  const href = getTeamHref(team.key);
                  const isActive = pathname === href;

                  return (
                    <li key={team.id}>
                      <Link
                        href={href}
                        aria-current={isActive ? "page" : undefined}
                        className={
                          isActive
                            ? "gap-sm bg-accent-soft px-sm text-label-md text-accent-ink flex min-h-8 items-center rounded-md transition-colors duration-150 ease-out"
                            : "gap-sm px-sm text-label-md text-text-secondary hover:bg-surface-muted hover:text-on-surface flex min-h-8 items-center rounded-md transition-colors duration-150 ease-out"
                        }
                      >
                        <span className="text-mono-sm shrink-0 font-mono">
                          {team.key}
                        </span>
                        <span className="truncate">{team.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="browse-teams-heading"
            className="space-y-xs"
          >
            <h2
              id="browse-teams-heading"
              className="px-sm text-label-sm text-text-secondary"
            >
              Browse teams
            </h2>

            {browseTeams.length === 0 ? (
              <p className="px-sm py-xs text-caption text-text-secondary">
                No other teams.
              </p>
            ) : (
              <ul role="list" className="space-y-xs">
                {browseTeams.map((team) => {
                  const href = getTeamHref(team.key);
                  const isActive = pathname === href;

                  return (
                    <li key={team.id}>
                      <Link
                        href={href}
                        aria-current={isActive ? "page" : undefined}
                        className={
                          isActive
                            ? "gap-sm bg-accent-soft px-sm text-label-md text-accent-ink flex min-h-8 items-center rounded-md transition-colors duration-150 ease-out"
                            : "gap-sm px-sm text-label-md text-text-secondary hover:bg-surface-muted hover:text-on-surface flex min-h-8 items-center rounded-md transition-colors duration-150 ease-out"
                        }
                      >
                        <span className="text-mono-sm shrink-0 font-mono">
                          {team.key}
                        </span>
                        <span className="truncate">{team.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </nav>
      )}

      <footer className="border-border p-md border-t">
        <div className="gap-sm flex items-center justify-between">
          <div className="gap-sm flex min-w-0 items-center">
            <UserAvatar name={currentUser.name} />
            <span className="text-label-md text-on-surface truncate">
              {currentUser.name}
            </span>
          </div>
          <form action={signOutAction} className="shrink-0">
            <button
              type="submit"
              className="gap-xs border-border-control bg-surface px-sm text-label-sm text-text-secondary hover:bg-surface-muted hover:text-on-surface inline-flex h-8 items-center rounded-md border transition-colors duration-150 ease-out"
            >
              <LogOut aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </footer>
    </aside>
  );
};
