"use client";

import { useContext } from "react";

import type { TaskQuickViewContextValue } from "@/providers/TaskQuickViewProvider";
import { TaskQuickViewContext } from "@/providers/TaskQuickViewProvider";

export function useTaskQuickView(): TaskQuickViewContextValue {
  const context = useContext(TaskQuickViewContext);
  if (!context) {
    throw new Error(
      "useTaskQuickView must be used within a TaskQuickViewProvider.",
    );
  }
  return context;
}
