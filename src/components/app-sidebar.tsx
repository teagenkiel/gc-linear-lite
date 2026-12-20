"use client";

import { LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { signOutAction } from "@/app/actions/auth";
import { SpectralMark } from "@/components/spectral-mark";
import { useMembershipMutation } from "@/components/use-membership-mutation";
import { UserAvatar } from "@/components/user-avatar";
import type { TeamWithMembership, User, Workspace } from "@/lib/domain";

interface AppSidebarProps {
  workspace: Workspace;
  teams: ReadonlyArray<TeamWithMembership>;
  currentUser: User;
}

export function AppSidebar({
  workspace,
  teams,
  currentUser,
}: AppSidebarProps): ReactNode {
  const pathname = usePathname();
  const membershipMutation = useMembershipMutation();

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
              No teams joined yet.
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

        <section aria-labelledby="browse-teams-heading" className="space-y-xs">
          <h2
            id="browse-teams-heading"
            className="px-sm text-label-sm text-text-secondary"
          >
            Browse teams
          </h2>

          {membershipMutation.error ? (
            <p
              role="alert"
              className="bg-error-surface px-sm py-xs text-caption text-error-ink rounded-md"
            >
              {membershipMutation.error.message}
            </p>
          ) : null}

          {browseTeams.length === 0 ? (
            <p className="px-sm py-xs text-caption text-text-secondary">
              You belong to every team.
            </p>
          ) : (
            <ul role="list" className="space-y-xs">
              {browseTeams.map((team) => {
                const href = getTeamHref(team.key);
                const isActive = pathname === href;
                const isJoiningThisTeam =
                  membershipMutation.isPending &&
                  membershipMutation.variables.teamId === team.id;

                return (
                  <li key={team.id} className="gap-xs flex items-center">
                    <Link
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      className={
                        isActive
                          ? "gap-sm bg-accent-soft px-sm text-label-md text-accent-ink flex min-h-8 min-w-0 flex-1 items-center rounded-md transition-colors duration-150 ease-out"
                          : "gap-sm px-sm text-label-md text-text-secondary hover:bg-surface-muted hover:text-on-surface flex min-h-8 min-w-0 flex-1 items-center rounded-md transition-colors duration-150 ease-out"
                      }
                    >
                      <span className="text-mono-sm shrink-0 font-mono">
                        {team.key}
                      </span>
                      <span className="truncate">{team.name}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        membershipMutation.mutate({
                          teamId: team.id,
                          action: "join",
                        })
                      }
                      disabled={membershipMutation.isPending}
                      aria-label={`Join ${team.name}`}
                      className="gap-xs border-border-control bg-surface px-sm text-label-sm text-on-surface hover:bg-surface-muted disabled:bg-surface-muted disabled:text-text-disabled inline-flex h-7 shrink-0 items-center rounded-md border transition-colors duration-150 ease-out disabled:cursor-not-allowed"
                    >
                      <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>{isJoiningThisTeam ? "Joining…" : "Join"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </nav>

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
}
