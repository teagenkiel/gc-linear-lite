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

import type { Task, TaskStatus } from "@/lib/types/task";

const HOVER_INTENT_DELAY_MS = 300;

type ScopedTaskId = {
  pathname: string;
  taskId: string;
};

export type TaskMovedEvent = {
  taskId: string;
  fromStatus?: TaskStatus;
  toStatus: TaskStatus;
};

export type TeamSurfaceRegistration = {
  teamId: string;
  onEditTask: (task: Task) => void;
  onTaskMoved?: (event: TaskMovedEvent) => void;
};

export type TaskQuickViewContextValue = {
  activeTeamId: string | null;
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
  notifyTaskMoved: (event: TaskMovedEvent) => void;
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
  const surfaceHandlersRef = useRef<Pick<
    TeamSurfaceRegistration,
    "onEditTask" | "onTaskMoved"
  > | null>(null);

  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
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
    setSelected(null);
    setHovered(null);
  }, [cancelHoverTimer]);

  const selectTask = useCallback(
    (taskId: string) => {
      cancelHoverTimer();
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
      surfaceHandlersRef.current = registration
        ? {
            onEditTask: registration.onEditTask,
            onTaskMoved: registration.onTaskMoved,
          }
        : null;
      setActiveTeamId(registration?.teamId ?? null);

      if (!registration) {
        cancelHoverTimer();
        setSelected(null);
        setHovered(null);
      }
    },
    [cancelHoverTimer],
  );

  const editTask = useCallback((task: Task) => {
    surfaceHandlersRef.current?.onEditTask(task);
  }, []);

  const notifyTaskMoved = useCallback((event: TaskMovedEvent) => {
    surfaceHandlersRef.current?.onTaskMoved?.(event);
  }, []);

  const activeTaskId = selectedTaskId ?? hoveredTaskId;
  const isPinned = selectedTaskId !== null;

  const value = useMemo<TaskQuickViewContextValue>(
    () => ({
      activeTeamId,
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
      notifyTaskMoved,
    }),
    [
      activeTeamId,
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
      notifyTaskMoved,
    ],
  );

  return (
    <TaskQuickViewContext.Provider value={value}>
      {children}
    </TaskQuickViewContext.Provider>
  );
};
