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
import {
  sortTasksForDone,
  sortTasksForQueue,
  sortTeamMembersForGrid,
} from "@/lib/tasks/sort";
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

function getDefaultTabStopTaskId(
  inFlightTasks: ReadonlyArray<Task>,
  backlogTasks: ReadonlyArray<Task>,
  doneTasks: ReadonlyArray<Task>,
  visibleMembers: ReadonlyArray<TeamMember>,
  currentUserId: string,
): string | null {
  if (inFlightTasks.length > 0) {
    const orderedVisibleMembers = sortTeamMembersForGrid(
      visibleMembers,
      currentUserId,
    );
    for (const status of IN_FLIGHT_READING_STATUS_ORDER) {
      for (const member of orderedVisibleMembers) {
        const firstInCell = sortTasksForQueue(
          inFlightTasks.filter(
            (task) => task.status === status && task.assignee?.id === member.id,
          ),
        )[0];
        if (firstInCell) {
          return firstInCell.id;
        }
      }
    }
  }

  return (
    sortTasksForQueue(backlogTasks)[0]?.id ??
    sortTasksForDone(doneTasks)[0]?.id ??
    null
  );
}

function getSelectableSectionTasks(
  tasks: ReadonlyArray<Task>,
  isExpanded: boolean,
): Array<Task> {
  return isExpanded ? tasks.filter((task) => !isOptimisticTask(task)) : [];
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
  doneTasks: ReadonlyArray<Task>;
  inFlightTasks: ReadonlyArray<Task>;
  backlogTasks: ReadonlyArray<Task>;
  visibleMembers: ReadonlyArray<TeamMember>;
  currentUserId: string;
  filters: TaskFilters;
  onEditTask: (task: Task) => void;
};

export function useGridNavigation({
  tasks,
  doneTasks,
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

  const [isDoneExpanded, setIsDoneExpanded] = useState(false);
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
    handleCardHoverEnd,
  } = useTaskQuickView();

  const snapshotCardAnchor = useCallback((taskId: string) => {
    const positioned = collectRenderedTaskCards().find(
      (entry) => entry.taskId === taskId,
    );
    if (positioned) {
      lastCardAnchorRef.current = positioned;
    }
  }, []);

  const recordFocusedCard = useCallback(
    (taskId: string) => {
      setLastFocusedCardId(taskId);
      pendingRemovedAnchorRef.current = null;
      snapshotCardAnchor(taskId);
    },
    [snapshotCardAnchor],
  );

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

      recordFocusedCard(taskId);
      return true;
    },
    [pinTask, recordFocusedCard],
  );

  const handleTaskMoved = useCallback(
    (event: TaskMovedEvent) => {
      if (isInFlightStatus(event.toStatus)) {
        setIsInFlightExpanded(true);
      } else if (event.toStatus === TaskStatus.Open) {
        setIsBacklogExpanded(true);
      } else if (event.toStatus === TaskStatus.Done && !isDoneExpanded) {
        clearSelection();
        return;
      }

      // Wait two animation frames so the moved card has mounted in its new grid cell.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          focusTaskCard(event.taskId, { select: false, scroll: true });
        });
      });
    },
    [clearSelection, focusTaskCard, isDoneExpanded],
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

  const visibleDoneTasks = getSelectableSectionTasks(doneTasks, isDoneExpanded);
  const visibleInFlightTasks = getSelectableSectionTasks(
    inFlightTasks,
    isInFlightExpanded,
  );
  const visibleBacklogTasks = getSelectableSectionTasks(
    backlogTasks,
    isBacklogExpanded,
  );
  const renderedSelectableTasks = [
    ...visibleDoneTasks,
    ...visibleInFlightTasks,
    ...visibleBacklogTasks,
  ];
  const renderedSelectableIds = new Set(
    renderedSelectableTasks.map((task) => task.id),
  );

  const defaultTabStopTaskId = getDefaultTabStopTaskId(
    visibleInFlightTasks,
    visibleBacklogTasks,
    visibleDoneTasks,
    visibleMembers,
    currentUserId,
  );

  const tabStopTaskId =
    firstVisibleTaskId(
      [selectedTaskId, lastFocusedCardId, hoveredTaskId],
      renderedSelectableIds,
    ) ?? defaultTabStopTaskId;

  const trackedAnchorTaskId = selectedTaskId ?? lastFocusedCardId;
  const visibleTrackedAnchorId =
    trackedAnchorTaskId && renderedSelectableIds.has(trackedAnchorTaskId)
      ? trackedAnchorTaskId
      : null;
  const departedTaskId =
    [selectedTaskId, lastFocusedCardId].find(
      (id): id is string => id !== null && !renderedSelectableIds.has(id),
    ) ?? null;
  const departedHoveredTaskId =
    hoveredTaskId && !renderedSelectableIds.has(hoveredTaskId)
      ? hoveredTaskId
      : null;

  // Keep a grid-relative snapshot of the current card's rendered position so if it leaves
  // the grid, the next arrow press continues from the nearest remaining card.
  useEffect(() => {
    if (!visibleTrackedAnchorId) {
      return;
    }

    snapshotCardAnchor(visibleTrackedAnchorId);
  }, [
    visibleTrackedAnchorId,
    tasks,
    filters,
    isDoneExpanded,
    isInFlightExpanded,
    isBacklogExpanded,
    snapshotCardAnchor,
  ]);

  // Clear selection and remember the departed card's grid-relative anchor whenever the
  // selected or last-focused task leaves the visible grids (e.g. moved to Done,
  // filtered out, or section collapsed).
  useEffect(() => {
    if (!tasks || !departedTaskId) {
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
    departedTaskId,
    selectedTaskId,
    lastFocusedCardId,
    tasks,
    clearSelection,
  ]);

  // Clear hover when the hovered card leaves the visible grids (e.g. its section is
  // collapsed by keyboard shortcut, where React does not fire onMouseLeave).
  useEffect(() => {
    if (!tasks || !departedHoveredTaskId) {
      return;
    }

    handleCardHoverEnd(departedHoveredTaskId);
  }, [tasks, departedHoveredTaskId, handleCardHoverEnd]);

  const handleCardFocus = useCallback(
    (taskId: string) => {
      recordFocusedCard(taskId);

      if (suppressNextFocusSelectRef.current) {
        suppressNextFocusSelectRef.current = false;
        return;
      }

      if (
        isPointerInteractionRef.current ||
        document.activeElement?.hasAttribute("data-restoring-focus")
      ) {
        return;
      }

      pinTask(taskId);
    },
    [pinTask, recordFocusedCard],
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

      if (targetTask.status === TaskStatus.Done) {
        event.preventDefault();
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

  const areSectionsVisible = tasks !== undefined;

  useShortcut({
    id: "toggle-done-section",
    keys: ["1"],
    label: "Toggle Done",
    group: ShortcutGroup.Navigate,
    order: 30,
    enabled: areSectionsVisible,
    handler: (event) => {
      event.preventDefault();
      setIsDoneExpanded((previous) => !previous);
    },
  });

  useShortcut({
    id: "toggle-in-flight-section",
    keys: ["2"],
    label: "Toggle In Flight",
    group: ShortcutGroup.Navigate,
    order: 40,
    enabled: areSectionsVisible,
    handler: (event) => {
      event.preventDefault();
      setIsInFlightExpanded((previous) => !previous);
    },
  });

  useShortcut({
    id: "toggle-backlog-section",
    keys: ["3"],
    label: "Toggle Backlog",
    group: ShortcutGroup.Navigate,
    order: 50,
    enabled: areSectionsVisible,
    handler: (event) => {
      event.preventDefault();
      setIsBacklogExpanded((previous) => !previous);
    },
  });

  return {
    isDoneExpanded,
    setIsDoneExpanded,
    isInFlightExpanded,
    setIsInFlightExpanded,
    isBacklogExpanded,
    setIsBacklogExpanded,
    renderedSelectableTasks,
    tabStopTaskId,
    handleCardFocus,
    handleTaskMoved,
    handleQuickViewClosed,
  };
}
