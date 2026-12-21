"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useShortcut } from "@/hooks/useShortcut";
import { useTaskQuickView } from "@/hooks/useTaskQuickView";
import type {
  ArrowDirection,
  PositionedCard,
} from "@/lib/shortcuts/grid-navigation";
import {
  collectRenderedTaskCards,
  findNearestCard,
  findNextCardInDirection,
  getStartingCardId,
} from "@/lib/shortcuts/grid-navigation";
import { isOptimisticTask } from "@/lib/tasks/optimistic";
import { sortTasksForQueue, sortTeamMembersForGrid } from "@/lib/tasks/sort";
import type { TaskFilters } from "@/lib/types/filter";
import { ShortcutGroup } from "@/lib/types/shortcut";
import type { Task } from "@/lib/types/task";
import { TaskStatus, isInFlightStatus } from "@/lib/types/task";
import type { TeamMember } from "@/lib/types/team";
import type { TaskMovedEvent } from "@/providers/TaskQuickViewProvider";

const IN_FLIGHT_READING_STATUS_ORDER: ReadonlyArray<TaskStatus> = [
  TaskStatus.Verification,
  TaskStatus.InReview,
  TaskStatus.InProgress,
];

const ARROW_KEY_TO_DIRECTION: Record<string, ArrowDirection> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};

function getFocusedTaskCardId(): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  return document.activeElement?.getAttribute("data-task-id") ?? null;
}

function getFirstReadingOrderTaskId(
  inFlightTasks: ReadonlyArray<Task>,
  backlogTasks: ReadonlyArray<Task>,
  visibleMembers: ReadonlyArray<TeamMember>,
  currentUserId: string,
  isInFlightExpanded: boolean,
  isBacklogExpanded: boolean,
): string | null {
  if (isInFlightExpanded && inFlightTasks.length > 0) {
    const orderedVisibleMembers = sortTeamMembersForGrid(
      visibleMembers,
      currentUserId,
    );
    for (const status of IN_FLIGHT_READING_STATUS_ORDER) {
      for (const member of orderedVisibleMembers) {
        const cellTasks = sortTasksForQueue(
          inFlightTasks.filter(
            (task) =>
              !isOptimisticTask(task) &&
              task.status === status &&
              task.assignee?.id === member.id,
          ),
        );
        if (cellTasks[0]) {
          return cellTasks[0].id;
        }
      }
    }
  }

  if (isBacklogExpanded) {
    const orderedBacklog = sortTasksForQueue(
      backlogTasks.filter((task) => !isOptimisticTask(task)),
    );
    return orderedBacklog[0]?.id ?? null;
  }

  return null;
}

function firstVisibleTaskId(
  candidates: ReadonlyArray<string | null>,
  visibleIds: ReadonlySet<string>,
): string | null {
  return (
    candidates.find((id): id is string => id !== null && visibleIds.has(id)) ??
    null
  );
}

type UseGridNavigationOptions = {
  tasks: ReadonlyArray<Task> | undefined;
  inFlightTasks: ReadonlyArray<Task>;
  backlogTasks: ReadonlyArray<Task>;
  visibleMembers: ReadonlyArray<TeamMember>;
  currentUserId: string;
  filters: TaskFilters;
  onEditTask: (task: Task) => void;
};

export function useGridNavigation({
  tasks,
  inFlightTasks,
  backlogTasks,
  visibleMembers,
  currentUserId,
  filters,
  onEditTask,
}: UseGridNavigationOptions) {
  const isPointerInteractionRef = useRef(false);
  const suppressNextFocusSelectRef = useRef(false);
  const lastCardAnchorRef = useRef<PositionedCard | null>(null);
  const pendingRemovedAnchorRef = useRef<PositionedCard | null>(null);

  const [isInFlightExpanded, setIsInFlightExpanded] = useState(true);
  const [isBacklogExpanded, setIsBacklogExpanded] = useState(true);
  const [lastFocusedCardId, setLastFocusedCardId] = useState<string | null>(
    null,
  );

  const {
    selectedTaskId,
    hoveredTaskId,
    activeTaskId,
    pinTask,
    clearSelection,
    closeQuickView,
  } = useTaskQuickView();

  const snapshotCardAnchor = useCallback((taskId: string) => {
    const positioned = collectRenderedTaskCards().find(
      (entry) => entry.taskId === taskId,
    );
    if (positioned) {
      lastCardAnchorRef.current = positioned;
    }
  }, []);

  const focusTaskCard = useCallback(
    (
      taskId: string,
      options?: { select?: boolean; scroll?: boolean },
    ): boolean => {
      const selector = `button[data-task-id="${CSS.escape(taskId)}"]`;
      const card = document.querySelector<HTMLButtonElement>(selector);
      if (!card) {
        return false;
      }

      if (options?.scroll !== false) {
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        card.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }

      if (options?.select) {
        pinTask(taskId);
      }

      if (document.activeElement !== card) {
        suppressNextFocusSelectRef.current = true;
        try {
          card.focus({ preventScroll: true });
        } finally {
          suppressNextFocusSelectRef.current = false;
        }
      }

      setLastFocusedCardId(taskId);
      pendingRemovedAnchorRef.current = null;
      snapshotCardAnchor(taskId);

      return true;
    },
    [pinTask, snapshotCardAnchor],
  );

  const handleTaskMoved = useCallback(
    (event: TaskMovedEvent) => {
      if (isInFlightStatus(event.toStatus)) {
        setIsInFlightExpanded(true);
      } else if (event.toStatus === TaskStatus.Open) {
        setIsBacklogExpanded(true);
      }

      // Wait two animation frames so the moved card has mounted in its new grid cell.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          focusTaskCard(event.taskId, { select: false, scroll: true });
        });
      });
    },
    [focusTaskCard],
  );

  const handleQuickViewClosed = useCallback(
    (closedTaskId: string) => {
      focusTaskCard(closedTaskId, { select: false, scroll: false });
    },
    [focusTaskCard],
  );

  useEffect(() => {
    function markPointerInteraction(): void {
      isPointerInteractionRef.current = true;
    }

    function markKeyboardInteraction(): void {
      isPointerInteractionRef.current = false;
    }

    window.addEventListener("pointerdown", markPointerInteraction, true);
    window.addEventListener("keydown", markKeyboardInteraction, true);
    return () => {
      window.removeEventListener("pointerdown", markPointerInteraction, true);
      window.removeEventListener("keydown", markKeyboardInteraction, true);
    };
  }, []);

  const renderedSelectableTasks = [
    ...(isInFlightExpanded ? inFlightTasks : []),
    ...(isBacklogExpanded ? backlogTasks : []),
  ].filter((task) => !isOptimisticTask(task));
  const renderedSelectableIds = new Set(
    renderedSelectableTasks.map((task) => task.id),
  );

  const firstReadingOrderTaskId = getFirstReadingOrderTaskId(
    inFlightTasks,
    backlogTasks,
    visibleMembers,
    currentUserId,
    isInFlightExpanded,
    isBacklogExpanded,
  );

  const tabStopTaskId =
    firstVisibleTaskId(
      [selectedTaskId, lastFocusedCardId, hoveredTaskId],
      renderedSelectableIds,
    ) ?? firstReadingOrderTaskId;

  const trackedAnchorTaskId = selectedTaskId ?? lastFocusedCardId;
  const isTrackedAnchorVisible =
    trackedAnchorTaskId !== null &&
    renderedSelectableIds.has(trackedAnchorTaskId);
  const isSelectedTaskVisible =
    selectedTaskId !== null && renderedSelectableIds.has(selectedTaskId);
  const isLastFocusedCardVisible =
    lastFocusedCardId !== null && renderedSelectableIds.has(lastFocusedCardId);

  // Keep a grid-relative snapshot of the current card's rendered position so if it leaves
  // the grid, the next arrow press continues from the nearest remaining card.
  useEffect(() => {
    if (!trackedAnchorTaskId || !isTrackedAnchorVisible) {
      return;
    }

    snapshotCardAnchor(trackedAnchorTaskId);
  }, [
    trackedAnchorTaskId,
    isTrackedAnchorVisible,
    tasks,
    filters,
    isInFlightExpanded,
    isBacklogExpanded,
    snapshotCardAnchor,
  ]);

  // Clear selection and remember the departed card's grid-relative anchor whenever the
  // selected or last-focused task leaves the visible grids (e.g. moved to Done,
  // filtered out, or section collapsed).
  useEffect(() => {
    if (!tasks) {
      return;
    }

    let departedTaskId: string | null = null;
    if (selectedTaskId && !isSelectedTaskVisible) {
      departedTaskId = selectedTaskId;
    } else if (lastFocusedCardId && !isLastFocusedCardVisible) {
      departedTaskId = lastFocusedCardId;
    }

    if (!departedTaskId) {
      return;
    }

    const previousAnchor = lastCardAnchorRef.current;
    if (previousAnchor && previousAnchor.taskId === departedTaskId) {
      pendingRemovedAnchorRef.current = previousAnchor;
      const nearestId = findNearestCard(
        collectRenderedTaskCards(),
        previousAnchor,
      );
      setLastFocusedCardId(nearestId);
    } else if (lastFocusedCardId === departedTaskId) {
      setLastFocusedCardId(null);
    }

    if (selectedTaskId === departedTaskId) {
      clearSelection();
    }
  }, [
    selectedTaskId,
    lastFocusedCardId,
    isSelectedTaskVisible,
    isLastFocusedCardVisible,
    tasks,
    clearSelection,
  ]);

  const handleCardFocus = useCallback(
    (taskId: string) => {
      setLastFocusedCardId(taskId);
      pendingRemovedAnchorRef.current = null;
      snapshotCardAnchor(taskId);

      if (suppressNextFocusSelectRef.current) {
        suppressNextFocusSelectRef.current = false;
        return;
      }

      if (document.activeElement?.hasAttribute("data-restoring-focus")) {
        return;
      }

      if (isPointerInteractionRef.current) {
        return;
      }

      pinTask(taskId);
    },
    [pinTask, snapshotCardAnchor],
  );

  function resolveArrowTarget(
    cards: ReadonlyArray<PositionedCard>,
    direction: ArrowDirection,
  ): string | null {
    const renderedIds = new Set(cards.map((card) => card.taskId));
    const currentCardId = firstVisibleTaskId(
      [selectedTaskId, getFocusedTaskCardId()],
      renderedIds,
    );

    if (currentCardId) {
      return findNextCardInDirection(cards, currentCardId, direction);
    }

    if (pendingRemovedAnchorRef.current) {
      const nearestCardId = findNearestCard(
        cards,
        pendingRemovedAnchorRef.current,
        direction,
      );
      pendingRemovedAnchorRef.current = null;
      return nearestCardId;
    }

    return getStartingCardId(cards, hoveredTaskId);
  }

  useShortcut({
    id: "grid-navigate",
    keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
    displayKeys: ["←", "→", "↑", "↓"],
    label: "Move selection",
    group: ShortcutGroup.Navigate,
    order: 10,
    allowRepeat: true,
    handler: (event) => {
      const direction = ARROW_KEY_TO_DIRECTION[event.key];
      if (!direction) {
        return;
      }

      const cards = collectRenderedTaskCards();
      if (cards.length === 0) {
        return;
      }

      event.preventDefault();
      const targetCardId = resolveArrowTarget(cards, direction);
      if (targetCardId) {
        focusTaskCard(targetCardId, { select: true, scroll: true });
      }
    },
  });

  useShortcut({
    id: "task-edit",
    keys: ["Enter"],
    displayKeys: ["Enter"],
    label: "Edit task",
    group: ShortcutGroup.ChangeTask,
    order: 10,
    handler: (event) => {
      const targetTaskId = activeTaskId ?? getFocusedTaskCardId();
      if (!targetTaskId) {
        return;
      }

      const targetTask = renderedSelectableTasks.find(
        (task) => task.id === targetTaskId,
      );
      if (!targetTask) {
        return;
      }

      event.preventDefault();
      pinTask(targetTask.id);
      onEditTask(targetTask);
    },
  });

  useShortcut({
    id: "quickview-close",
    keys: ["Escape"],
    displayKeys: ["Esc"],
    label: "Close menu, dialog, or quick-view",
    group: ShortcutGroup.General,
    order: 20,
    handler: (event) => {
      if (!activeTaskId) {
        return;
      }

      event.preventDefault();
      closeQuickView();
    },
  });

  return {
    isInFlightExpanded,
    setIsInFlightExpanded,
    isBacklogExpanded,
    setIsBacklogExpanded,
    tabStopTaskId,
    handleCardFocus,
    handleTaskMoved,
    handleQuickViewClosed,
  };
}
