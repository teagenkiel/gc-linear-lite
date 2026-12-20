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

export type AdvanceTaskErrorState = {
  taskId: string;
  message: string;
};

export type TeamSurfaceRegistration = {
  teamId: string;
  isCurrentUserMember: boolean;
  isAdvancingTask: boolean;
  advanceError: AdvanceTaskErrorState | null;
  onEditTask: (task: Task) => void;
  onAdvanceTask: (task: Task) => void;
  onClearAdvanceError: () => void;
};

export type TaskQuickViewContextValue = {
  activeTeamId: string | null;
  isCurrentUserMember: boolean;
  isAdvancingTask: boolean;
  advanceError: AdvanceTaskErrorState | null;
  selectedTaskId: string | null;
  activeTaskId: string | null;
  isPinned: boolean;
  selectTask: (taskId: string) => void;
  pinTask: (taskId: string) => void;
  clearSelection: () => void;
  handleCardHoverStart: (taskId: string) => void;
  handleCardHoverEnd: (taskId: string) => void;
  registerTeamSurface: (registration: TeamSurfaceRegistration | null) => void;
  editTask: (task: Task) => void;
  advanceTask: (task: Task) => void;
};

export const TaskQuickViewContext =
  createContext<TaskQuickViewContextValue | null>(null);

type TaskQuickViewProviderProps = {
  children: React.ReactNode;
};

export const TaskQuickViewProvider: React.FC<TaskQuickViewProviderProps> = ({
  children,
}) => {
  const pathname = usePathname();
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editHandlerRef = useRef<((task: Task) => void) | null>(null);
  const advanceHandlerRef = useRef<((task: Task) => void) | null>(null);
  const clearAdvanceErrorRef = useRef<(() => void) | null>(null);

  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [isCurrentUserMember, setIsCurrentUserMember] = useState(false);
  const [isAdvancingTask, setIsAdvancingTask] = useState(false);
  const [advanceError, setAdvanceError] =
    useState<AdvanceTaskErrorState | null>(null);
  const [selected, setSelected] = useState<ScopedTaskId | null>(null);
  const [hovered, setHovered] = useState<ScopedTaskId | null>(null);

  const selectedTaskId =
    selected && selected.pathname === pathname ? selected.taskId : null;
  const hoveredTaskId =
    hovered && hovered.pathname === pathname ? hovered.taskId : null;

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

  const clearSelection = useCallback(() => {
    cancelHoverTimer();
    clearAdvanceErrorRef.current?.();
    setSelected(null);
    setHovered(null);
  }, [cancelHoverTimer]);

  const selectTask = useCallback(
    (taskId: string) => {
      cancelHoverTimer();
      clearAdvanceErrorRef.current?.();
      setHovered(null);
      setSelected((previous) =>
        previous && previous.pathname === pathname && previous.taskId === taskId
          ? null
          : { pathname, taskId },
      );
    },
    [cancelHoverTimer, pathname],
  );

  const pinTask = useCallback(
    (taskId: string) => {
      cancelHoverTimer();
      setHovered(null);
      setSelected({ pathname, taskId });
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

  const registerTeamSurface = useCallback(
    (registration: TeamSurfaceRegistration | null) => {
      editHandlerRef.current = registration?.onEditTask ?? null;
      advanceHandlerRef.current = registration?.onAdvanceTask ?? null;
      clearAdvanceErrorRef.current = registration?.onClearAdvanceError ?? null;
      setActiveTeamId(registration?.teamId ?? null);
      setIsCurrentUserMember(registration?.isCurrentUserMember ?? false);
      setIsAdvancingTask(registration?.isAdvancingTask ?? false);
      setAdvanceError(registration?.advanceError ?? null);

      if (!registration) {
        cancelHoverTimer();
        setSelected(null);
        setHovered(null);
      }
    },
    [cancelHoverTimer],
  );

  const editTask = useCallback((task: Task) => {
    clearAdvanceErrorRef.current?.();
    editHandlerRef.current?.(task);
  }, []);

  const advanceTask = useCallback((task: Task) => {
    advanceHandlerRef.current?.(task);
  }, []);

  const activeTaskId = selectedTaskId ?? hoveredTaskId;
  const isPinned = selectedTaskId !== null;

  const value = useMemo<TaskQuickViewContextValue>(
    () => ({
      activeTeamId,
      isCurrentUserMember,
      isAdvancingTask,
      advanceError,
      selectedTaskId,
      activeTaskId,
      isPinned,
      selectTask,
      pinTask,
      clearSelection,
      handleCardHoverStart,
      handleCardHoverEnd,
      registerTeamSurface,
      editTask,
      advanceTask,
    }),
    [
      activeTeamId,
      isCurrentUserMember,
      isAdvancingTask,
      advanceError,
      selectedTaskId,
      activeTaskId,
      isPinned,
      selectTask,
      pinTask,
      clearSelection,
      handleCardHoverStart,
      handleCardHoverEnd,
      registerTeamSurface,
      editTask,
      advanceTask,
    ],
  );

  return (
    <TaskQuickViewContext.Provider value={value}>
      {children}
    </TaskQuickViewContext.Provider>
  );
};
