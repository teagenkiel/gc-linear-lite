"use client";

import { Plus } from "lucide-react";
import type React from "react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/primitives/Button";
import { CollapsibleSection } from "@/components/primitives/CollapsibleSection";
import { Keycap } from "@/components/primitives/Keycap";
import { BacklogGrid } from "@/components/views/BacklogGrid";
import { DoneGrid } from "@/components/views/DoneGrid";
import { InFlightGrid } from "@/components/views/InFlightGrid";
import { SavedViewControl } from "@/components/views/SavedViewControl";
import { TeamFilterBar } from "@/components/views/TeamFilterBar";
import {
  TaskRecoveryBanners,
  TeamHomeErrorBanner,
  TeamHomeSkeleton,
} from "@/components/views/TeamHomeStates";
import { useTeamTasks } from "@/hooks/queries/useTeamTasks";
import { useGridNavigation } from "@/hooks/useGridNavigation";
import { useTaskDialogs } from "@/hooks/useTaskDialogs";
import { useTaskFieldShortcuts } from "@/hooks/useTaskFieldShortcuts";
import { useTaskFilters } from "@/hooks/useTaskFilters";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import {
  filterTeamTasks,
  getVisibleInFlightMembers,
} from "@/lib/filters/match";
import { TaskStatus, isInFlightStatus } from "@/lib/types/task";
import type { Team, TeamMember } from "@/lib/types/team";

type TeamTasksViewProps = {
  team: Pick<Team, "id" | "name" | "key">;
  members: ReadonlyArray<TeamMember>;
  currentUserId: string;
};

export const TeamTasksView: React.FC<TeamTasksViewProps> = ({
  team,
  members,
  currentUserId,
}) => {
  const newTaskButtonRef = useRef<HTMLButtonElement | null>(null);

  const {
    data: tasks,
    isPending,
    isError,
    error,
    refetch,
  } = useTeamTasks(team.id);
  const {
    filters,
    hasActiveFilters,
    setFilters,
    toggleFilterValue,
    clearFilters,
  } = useTaskFilters(members);
  const { registerTeamSurface } = useTaskQuickView();

  const dialogs = useTaskDialogs({
    team,
    members,
    currentUserId,
    tasks,
    newTaskButtonRef,
  });

  const visibleMembers = getVisibleInFlightMembers(members, filters);
  const visibleMemberIds = new Set(visibleMembers.map((member) => member.id));
  const filteredTasks = filterTeamTasks(tasks ?? [], filters);
  const doneTasks = filteredTasks.filter(
    (task) => task.status === TaskStatus.Done,
  );
  const inFlightTasks = filteredTasks.filter(
    (task) =>
      isInFlightStatus(task.status) &&
      task.assignee !== null &&
      visibleMemberIds.has(task.assignee.id),
  );
  const backlogTasks = filteredTasks.filter(
    (task) => task.status === TaskStatus.Open,
  );

  const gridNav = useGridNavigation({
    tasks,
    doneTasks,
    inFlightTasks,
    backlogTasks,
    visibleMembers,
    currentUserId,
    filters,
    onEditTask: dialogs.openEditTask,
  });

  useTaskFieldShortcuts({
    teamId: team.id,
    members,
    currentUserId,
    renderedSelectableTasks: gridNav.renderedSelectableTasks,
    isDoneExpanded: gridNav.isDoneExpanded,
  });

  useEffect(() => {
    registerTeamSurface({
      teamId: team.id,
      onEditTask: dialogs.openEditTask,
      onTaskMoved: gridNav.handleTaskMoved,
      onQuickViewClosed: gridNav.handleQuickViewClosed,
    });
  }, [
    team.id,
    dialogs.openEditTask,
    gridNav.handleTaskMoved,
    gridNav.handleQuickViewClosed,
    registerTeamSurface,
  ]);

  useEffect(() => {
    return () => {
      registerTeamSurface(null);
    };
  }, [registerTeamSurface]);

  const loadErrorMessage =
    error instanceof Error ? error.message : "Failed to load tasks.";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-border bg-surface px-lg py-md sm:px-xl space-y-sm border-b">
        <div className="gap-md flex items-center justify-between">
          <div className="gap-sm flex min-w-0 items-center">
            <span className="bg-surface-muted px-xs text-mono-sm text-text-secondary rounded-sm py-0.5 font-mono">
              {team.key}
            </span>
            <h1 className="text-headline-lg text-on-surface truncate">
              {team.name}
            </h1>
          </div>

          <Button
            ref={newTaskButtonRef}
            variant="primary"
            aria-disabled={dialogs.isCreatePending}
            aria-busy={dialogs.isCreatePending}
            className={
              dialogs.isCreatePending
                ? "bg-surface-muted text-text-disabled hover:bg-surface-muted active:bg-surface-muted cursor-not-allowed"
                : undefined
            }
            onClick={dialogs.openCreateDialog}
          >
            <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>New task</span>
            <Keycap variant="onPrimary" className="ml-xs">
              C
            </Keycap>
          </Button>
        </div>

        <SavedViewControl
          teamId={team.id}
          currentUserId={currentUserId}
          filters={filters}
          onSelectFilters={setFilters}
        >
          {(savedViewSelector) => (
            <TeamFilterBar
              filters={filters}
              members={members}
              currentUserId={currentUserId}
              leadingSlot={savedViewSelector}
              onToggleFilter={toggleFilterValue}
              onClearFilters={clearFilters}
            />
          )}
        </SavedViewControl>
      </header>

      <main className="px-lg py-lg sm:px-xl space-y-lg flex-1">
        <TaskRecoveryBanners
          failedCreateDraft={dialogs.failedCreateDraft}
          failedEdits={dialogs.backgroundFailedEdits}
          onReopenCreateDraft={dialogs.reopenFailedCreate}
          onDismissCreateDraft={dialogs.dismissFailedCreate}
          onReopenDraft={dialogs.openTaskByIdentifier}
          onDismiss={dialogs.dismissFailedEdit}
        />

        {isPending ? (
          <TeamHomeSkeleton />
        ) : isError && tasks === undefined ? (
          <TeamHomeErrorBanner
            message={loadErrorMessage}
            onRetry={() => void refetch()}
          />
        ) : (
          <div data-grid-root="true" className="space-y-lg">
            {isError ? (
              <TeamHomeErrorBanner
                message={`Could not refresh tasks. ${loadErrorMessage}`}
                onRetry={() => void refetch()}
              />
            ) : null}

            <CollapsibleSection
              title="Done"
              count={doneTasks.length}
              expanded={gridNav.isDoneExpanded}
              onExpandedChange={gridNav.setIsDoneExpanded}
              contentClassName="p-0 overflow-x-visible"
            >
              <DoneGrid
                tasks={doneTasks}
                tabStopTaskId={gridNav.tabStopTaskId}
                onCardFocus={gridNav.handleCardFocus}
                emptyMessage={
                  hasActiveFilters ? "No matching tasks" : undefined
                }
              />
            </CollapsibleSection>

            <CollapsibleSection
              title="In Flight"
              count={inFlightTasks.length}
              expanded={gridNav.isInFlightExpanded}
              onExpandedChange={gridNav.setIsInFlightExpanded}
            >
              <InFlightGrid
                tasks={inFlightTasks}
                members={visibleMembers}
                currentUserId={currentUserId}
                tabStopTaskId={gridNav.tabStopTaskId}
                onCardFocus={gridNav.handleCardFocus}
                emptyMessage={
                  hasActiveFilters && members.length > 0
                    ? "No matching members"
                    : undefined
                }
              />
            </CollapsibleSection>

            <CollapsibleSection
              title="Backlog"
              count={backlogTasks.length}
              expanded={gridNav.isBacklogExpanded}
              onExpandedChange={gridNav.setIsBacklogExpanded}
            >
              <BacklogGrid
                tasks={backlogTasks}
                tabStopTaskId={gridNav.tabStopTaskId}
                onCardFocus={gridNav.handleCardFocus}
                emptyMessage={
                  hasActiveFilters ? "No matching tasks" : undefined
                }
              />
            </CollapsibleSection>
          </div>
        )}
      </main>
    </div>
  );
};
