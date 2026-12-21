"use client";

import { useContext } from "react";

import type { DialogContextValue } from "@/providers/DialogProvider";
import { DialogContext } from "@/providers/DialogProvider";

export function useDialog(): DialogContextValue {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("useDialog must be used within a DialogProvider.");
  }
  return context;
}
