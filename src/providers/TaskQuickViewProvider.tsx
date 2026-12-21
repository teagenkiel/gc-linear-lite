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

const HOVER_INTENT_DELAY_MS = 50;
const HOVER_LEAVE_DELAY_MS = 50;

type ScopedTaskId = {
  pathname: string;
  taskId: string;
};

export type TaskMovedEvent = {
  taskId: string;
  fromStatus?: TaskStatus;
  toStatus: TaskStatus;
};

export type QuickViewNotice = {
  taskId: string;
  tone: "error" | "info";
  message: string;
};

type ScopedQuickViewNotice = QuickViewNotice & {
  pathname: string;
};

export type TeamSurfaceRegistration = {
  teamId: string;
  onEditTask: (task: Task) => void;
  onTaskMoved?: (event: TaskMovedEvent) => void;
  onQuickViewClosed?: (taskId: string) => void;
};

export type TaskQuickViewContextValue = {
  activeTeamId: string | null;
  selectedTaskId: string | null;
  hoveredTaskId: string | null;
  activeTaskId: string | null;
  isPinned: boolean;
  quickViewNotice: QuickViewNotice | null;
  selectTask: (taskId: string) => void;
  pinTask: (taskId: string) => void;
  clearSelection: () => void;
  closeQuickView: () => void;
  setQuickViewNotice: (notice: QuickViewNotice) => void;
  clearQuickViewNotice: () => void;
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
  const pointerTaskIdRef = useRef<string | null>(null);
  const surfaceHandlersRef = useRef<Pick<
    TeamSurfaceRegistration,
    "onEditTask" | "onTaskMoved" | "onQuickViewClosed"
  > | null>(null);

  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ScopedTaskId | null>(null);
  const [hovered, setHovered] = useState<ScopedTaskId | null>(null);
  const [notice, setNotice] = useState<ScopedQuickViewNotice | null>(null);

  const selectedTaskId =
    selected && selected.pathname === pathname ? selected.taskId : null;
  const hoveredTaskId =
    hovered && hovered.pathname === pathname ? hovered.taskId : null;
  const quickViewNotice = useMemo<QuickViewNotice | null>(
    () =>
      notice && notice.pathname === pathname
        ? {
            taskId: notice.taskId,
            tone: notice.tone,
            message: notice.message,
          }
        : null,
    [notice, pathname],
  );

  const cancelHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      pointerTaskIdRef.current = null;
      cancelHoverTimer();
    };
  }, [pathname, cancelHoverTimer]);

  const setQuickViewNotice = useCallback(
    (nextNotice: QuickViewNotice) => {
      setNotice({ ...nextNotice, pathname });
    },
    [pathname],
  );

  const clearQuickViewNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const clearSelection = useCallback(() => {
    pointerTaskIdRef.current = null;
    cancelHoverTimer();
    setSelected(null);
    setHovered(null);
    setNotice(null);
  }, [cancelHoverTimer]);

  const closeQuickView = useCallback(() => {
    const closedTaskId = selectedTaskId;
    clearSelection();

    if (closedTaskId) {
      surfaceHandlersRef.current?.onQuickViewClosed?.(closedTaskId);
    }
  }, [clearSelection, selectedTaskId]);

  const selectTask = useCallback(
    (taskId: string) => {
      pointerTaskIdRef.current = null;
      cancelHoverTimer();
      setHovered(null);
      setNotice(null);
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
      pointerTaskIdRef.current = null;
      cancelHoverTimer();
      setHovered(null);
      setNotice((previous) =>
        previous && previous.pathname === pathname && previous.taskId === taskId
          ? previous
          : null,
      );
      setSelected({ pathname, taskId });
    },
    [cancelHoverTimer, pathname],
  );

  const handleCardHoverStart = useCallback(
    (taskId: string) => {
      pointerTaskIdRef.current = taskId;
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
      if (pointerTaskIdRef.current !== taskId) {
        return;
      }

      pointerTaskIdRef.current = null;
      cancelHoverTimer();
      hoverTimerRef.current = setTimeout(() => {
        hoverTimerRef.current = null;
        setHovered(null);
      }, HOVER_LEAVE_DELAY_MS);
    },
    [cancelHoverTimer],
  );

  const registerTeamSurface = useCallback(
    (registration: TeamSurfaceRegistration | null) => {
      surfaceHandlersRef.current = registration
        ? {
            onEditTask: registration.onEditTask,
            onTaskMoved: registration.onTaskMoved,
            onQuickViewClosed: registration.onQuickViewClosed,
          }
        : null;
      setActiveTeamId(registration?.teamId ?? null);

      if (!registration) {
        pointerTaskIdRef.current = null;
        cancelHoverTimer();
        setSelected(null);
        setHovered(null);
        setNotice(null);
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
      hoveredTaskId,
      activeTaskId,
      isPinned,
      quickViewNotice,
      selectTask,
      pinTask,
      clearSelection,
      closeQuickView,
      setQuickViewNotice,
      clearQuickViewNotice,
      handleCardHoverStart,
      handleCardHoverEnd,
      registerTeamSurface,
      editTask,
      notifyTaskMoved,
    }),
    [
      activeTeamId,
      selectedTaskId,
      hoveredTaskId,
      activeTaskId,
      isPinned,
      quickViewNotice,
      selectTask,
      pinTask,
      clearSelection,
      closeQuickView,
      setQuickViewNotice,
      clearQuickViewNotice,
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
