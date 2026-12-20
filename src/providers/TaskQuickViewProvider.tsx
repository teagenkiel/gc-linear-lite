"use client";

import { usePathname } from "next/navigation";
import type React from "react";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { Task } from "@/lib/types/task";

const HOVER_INTENT_DELAY_MS = 300;

type ScopedTaskId = {
  pathname: string;
  taskId: string;
};

export type TeamSurfaceRegistration = {
  teamId: string;
  onEditTask: (task: Task) => void;
};

export type TaskQuickViewContextValue = {
  activeTeamId: string | null;
  selectedTaskId: string | null;
  activeTaskId: string | null;
  isPinned: boolean;
  selectTask: (taskId: string) => void;
  clearSelection: (options?: { restoreFocus?: boolean }) => void;
  handleCardHoverStart: (taskId: string) => void;
  handleCardHoverEnd: (taskId: string) => void;
  handleCardFocus: (taskId: string) => void;
  handleCardBlur: (taskId: string) => void;
  registerTeamSurface: (registration: TeamSurfaceRegistration | null) => void;
  setIsDialogOpen: (open: boolean) => void;
  editTask: (task: Task) => void;
};

export const TaskQuickViewContext =
  createContext<TaskQuickViewContextValue | null>(null);

type TaskQuickViewProviderProps = {
  children: React.ReactNode;
};

function focusCardByTaskId(taskId: string): void {
  const selector = `button[data-task-id="${CSS.escape(taskId)}"]`;
  const card = document.querySelector<HTMLButtonElement>(selector);
  if (card) {
    requestAnimationFrame(() => {
      card.focus();
    });
  }
}

export const TaskQuickViewProvider: React.FC<TaskQuickViewProviderProps> = ({
  children,
}) => {
  const pathname = usePathname();
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editHandlerRef = useRef<((task: Task) => void) | null>(null);

  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ScopedTaskId | null>(null);
  const [hovered, setHovered] = useState<ScopedTaskId | null>(null);
  const [focused, setFocused] = useState<ScopedTaskId | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const selectedTaskId =
    selected && selected.pathname === pathname ? selected.taskId : null;
  const hoveredTaskId =
    hovered && hovered.pathname === pathname ? hovered.taskId : null;
  const focusedTaskId =
    focused && focused.pathname === pathname ? focused.taskId : null;

  const cancelHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelHoverTimer();
    };
  }, [pathname, cancelHoverTimer]);

  const clearSelection = useCallback(
    (options?: { restoreFocus?: boolean }) => {
      cancelHoverTimer();
      setSelected((previous) => {
        if (
          previous &&
          previous.pathname === pathname &&
          options?.restoreFocus
        ) {
          focusCardByTaskId(previous.taskId);
        }
        return null;
      });
      setHovered(null);
      setFocused(null);
    },
    [cancelHoverTimer, pathname],
  );

  const selectTask = useCallback(
    (taskId: string) => {
      cancelHoverTimer();
      setHovered(null);
      setFocused(null);
      setSelected((previous) =>
        previous && previous.pathname === pathname && previous.taskId === taskId
          ? null
          : { pathname, taskId },
      );
    },
    [cancelHoverTimer, pathname],
  );

  const handleCardHoverStart = useCallback(
    (taskId: string) => {
      cancelHoverTimer();
      hoverTimerRef.current = setTimeout(() => {
        hoverTimerRef.current = null;
        setHovered({ pathname, taskId });
      }, HOVER_INTENT_DELAY_MS);
    },
    [cancelHoverTimer, pathname],
  );

  const handleCardHoverEnd = useCallback(
    (taskId: string) => {
      cancelHoverTimer();
      setHovered((previous) =>
        previous && previous.taskId === taskId ? null : previous,
      );
    },
    [cancelHoverTimer],
  );

  const handleCardFocus = useCallback(
    (taskId: string) => {
      cancelHoverTimer();
      setHovered(null);
      setFocused({ pathname, taskId });
    },
    [cancelHoverTimer, pathname],
  );

  const handleCardBlur = useCallback((taskId: string) => {
    setFocused((previous) =>
      previous && previous.taskId === taskId ? null : previous,
    );
  }, []);

  const registerTeamSurface = useCallback(
    (registration: TeamSurfaceRegistration | null) => {
      editHandlerRef.current = registration?.onEditTask ?? null;
      setActiveTeamId(registration?.teamId ?? null);

      if (!registration) {
        cancelHoverTimer();
        setSelected(null);
        setHovered(null);
        setFocused(null);
        setIsDialogOpen(false);
      }
    },
    [cancelHoverTimer],
  );

  const editTask = useCallback((task: Task) => {
    editHandlerRef.current?.(task);
  }, []);

  // Deselect on Escape when no modal dialog is open.
  useEffect(() => {
    if (!selectedTaskId || isDialogOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== "Escape" || event.defaultPrevented) {
        return;
      }

      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) {
        return;
      }

      const quickViewElement = document.querySelector("[data-task-quick-view]");
      const focusInsideQuickView =
        quickViewElement !== null &&
        quickViewElement.contains(document.activeElement);

      clearSelection({ restoreFocus: focusInsideQuickView });
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTaskId, isDialogOpen, clearSelection]);

  const activeTaskId = selectedTaskId ?? focusedTaskId ?? hoveredTaskId;
  const isPinned = selectedTaskId !== null;

  const value = useMemo<TaskQuickViewContextValue>(
    () => ({
      activeTeamId,
      selectedTaskId,
      activeTaskId,
      isPinned,
      selectTask,
      clearSelection,
      handleCardHoverStart,
      handleCardHoverEnd,
      handleCardFocus,
      handleCardBlur,
      registerTeamSurface,
      setIsDialogOpen,
      editTask,
    }),
    [
      activeTeamId,
      selectedTaskId,
      activeTaskId,
      isPinned,
      selectTask,
      clearSelection,
      handleCardHoverStart,
      handleCardHoverEnd,
      handleCardFocus,
      handleCardBlur,
      registerTeamSurface,
      editTask,
    ],
  );

  return (
    <TaskQuickViewContext.Provider value={value}>
      {children}
    </TaskQuickViewContext.Provider>
  );
};
