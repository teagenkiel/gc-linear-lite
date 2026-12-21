"use client";

import { Keyboard, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { useCallback, useMemo, useRef } from "react";

import { signOutAction } from "@/app/actions/auth";
import { Keycap } from "@/components/primitives/Keycap";
import type { PickerOption } from "@/components/primitives/PickerList";
import { PickerList } from "@/components/primitives/PickerList";
import { SpectralMark } from "@/components/primitives/SpectralMark";
import { UserAvatar } from "@/components/primitives/UserAvatar";
import { ShortcutHelpContent } from "@/components/views/ShortcutHelpContent";
import { TaskQuickView } from "@/components/views/TaskQuickView";
import type { AdvanceTaskStatusVariables } from "@/hooks/mutations/useAdvanceTaskStatus";
import { useAdvanceTaskStatus } from "@/hooks/mutations/useAdvanceTaskStatus";
import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import { useDialog } from "@/hooks/useDialog";
import { useShortcut } from "@/hooks/useShortcut";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import { isOptimisticTask } from "@/lib/tasks/optimistic";
import { getForwardTransition } from "@/lib/tasks/transitions";
import { ShortcutGroup } from "@/lib/types/shortcut";
import type { Task } from "@/lib/types/task";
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
  const router = useRouter();
  const { openDialog } = useDialog();
  const isAdvanceInFlightRef = useRef(false);

  const {
    activeTeamId,
    activeTaskId,
    selectedTaskId,
    isPinned,
    quickViewNotice,
    pinTask,
    clearSelection,
    closeQuickView,
    setQuickViewNotice,
    clearQuickViewNotice,
    editTask,
    notifyTaskMoved,
  } = useTaskQuickView();
  const { data: teamTasks } = useTeamTasks(activeTeamId);

  const activeTeam = teams.find((team) => team.id === activeTeamId) ?? null;
  const isCurrentUserMember = activeTeam?.isMember ?? false;

  const handleAdvanceError = useCallback(
    (mutationError: Error, variables: AdvanceTaskStatusVariables) => {
      const message = mutationError.message || "Could not advance task status.";
      pinTask(variables.taskId);
      setQuickViewNotice({
        taskId: variables.taskId,
        tone: "error",
        message,
      });
      notifyTaskMoved({
        taskId: variables.taskId,
        toStatus: variables.fromStatus,
      });
    },
    [pinTask, setQuickViewNotice, notifyTaskMoved],
  );

  const advanceTaskStatusMutation = useAdvanceTaskStatus({
    teamId: activeTeamId,
    currentUser: {
      id: currentUser.id,
      name: currentUser.name,
      avatarUrl: currentUser.avatarUrl,
    },
    isCurrentUserMember,
    onAdvanceError: handleAdvanceError,
  });

  const activeTask =
    activeTaskId && teamTasks
      ? (teamTasks.find(
          (task) => task.id === activeTaskId && task.status !== TaskStatus.Done,
        ) ?? null)
      : null;
  const isShowingPinnedTask =
    isPinned && activeTask !== null && activeTask.id === selectedTaskId;

  function handleAdvanceTask(task: Task): void {
    if (
      isAdvanceInFlightRef.current ||
      advanceTaskStatusMutation.isPending ||
      isOptimisticTask(task)
    ) {
      return;
    }

    const transition = getForwardTransition(task, {
      actorId: currentUser.id,
      actorIsMember: isCurrentUserMember,
    });
    if (!transition.ok) {
      return;
    }

    isAdvanceInFlightRef.current = true;
    clearQuickViewNotice();

    advanceTaskStatusMutation.mutate(
      { taskId: task.id, fromStatus: task.status },
      {
        onSettled: () => {
          isAdvanceInFlightRef.current = false;
        },
      },
    );

    if (transition.nextStatus === TaskStatus.Done) {
      clearSelection();
      return;
    }

    notifyTaskMoved({
      taskId: task.id,
      fromStatus: task.status,
      toStatus: transition.nextStatus,
    });
  }

  function handleEditQuickViewTask(task: Task): void {
    clearQuickViewNotice();
    editTask(task);
  }

  const yourTeams = useMemo(
    () => teams.filter((team) => team.isMember),
    [teams],
  );
  const browseTeams = useMemo(
    () => teams.filter((team) => !team.isMember),
    [teams],
  );

  const getTeamHref = useCallback(
    (teamKey: string): string => {
      return `/w/${workspace.slug}/team/${teamKey.toLowerCase()}`;
    },
    [workspace.slug],
  );

  const orderedTeams = useMemo(
    () => [...yourTeams, ...browseTeams],
    [yourTeams, browseTeams],
  );

  useShortcut({
    id: "go-to-team",
    keys: ["g"],
    label: "Go to team",
    group: ShortcutGroup.Navigate,
    order: 20,
    enabled: orderedTeams.length > 0,
    handler: (event) => {
      event.preventDefault();
      const options: Array<PickerOption> = orderedTeams.map((team, index) => ({
        id: team.id,
        label: team.name,
        meta: team.key,
        checked: pathname === getTeamHref(team.key),
        shortcutKey: index < 9 ? String(index + 1) : undefined,
      }));
      const currentTeam = orderedTeams.find(
        (team) => pathname === getTeamHref(team.key),
      );

      openDialog({
        key: "go-to-team",
        title: "Go to team",
        description: "Jump to a team in this workspace.",
        size: "md",
        contentClassName: "p-lg gap-md",
        titleClassName: "text-title-sm",
        content: (
          <PickerList
            options={options}
            initialHighlightedId={
              currentTeam?.id ?? orderedTeams[0]?.id ?? null
            }
            listLabel="Go to team"
            onSelect={(teamId) => {
              const selectedTeam = orderedTeams.find(
                (team) => team.id === teamId,
              );
              if (!selectedTeam) {
                return;
              }
              const href = getTeamHref(selectedTeam.key);
              if (href !== pathname) {
                router.push(href);
              }
            }}
          />
        ),
      });
    },
  });

  function openShortcutHelp(): void {
    openDialog({
      key: "shortcut-help",
      title: "Keyboard shortcuts",
      description:
        "Available keyboard shortcuts grouped by Navigate, Change a Task, and General.",
      size: "lg",
      content: <ShortcutHelpContent />,
    });
  }

  useShortcut({
    id: "shortcut-help",
    keys: ["?"],
    displayKeys: ["?"],
    label: "Shortcut help",
    group: ShortcutGroup.General,
    order: 30,
    handler: (event) => {
      event.preventDefault();
      openShortcutHelp();
    },
  });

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
          currentUserId={currentUser.id}
          isCurrentUserMember={isCurrentUserMember}
          isAdvancing={advanceTaskStatusMutation.isPending}
          notice={
            quickViewNotice?.taskId === activeTask.id ? quickViewNotice : null
          }
          onClose={closeQuickView}
          onEdit={handleEditQuickViewTask}
          onAdvance={handleAdvanceTask}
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

      <footer className="border-border p-md space-y-sm border-t">
        <button
          type="button"
          onClick={openShortcutHelp}
          className="gap-sm px-sm text-label-sm text-text-secondary hover:bg-surface-muted hover:text-on-surface flex h-8 w-full items-center justify-between rounded-md transition-colors duration-150 ease-out"
        >
          <span className="gap-sm inline-flex items-center">
            <Keyboard aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Shortcuts</span>
          </span>
          <Keycap>?</Keycap>
        </button>

        <div className="gap-sm flex items-center justify-between">
          <div className="gap-sm flex min-w-0 items-center">
            <UserAvatar
              name={currentUser.name}
              avatarUrl={currentUser.avatarUrl}
            />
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
