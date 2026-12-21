"use client";

import { useContext } from "react";

import type { ShortcutRegistryContextValue } from "@/providers/ShortcutRegistryProvider";
import { ShortcutRegistryContext } from "@/providers/ShortcutRegistryProvider";

export function useShortcutRegistry(): ShortcutRegistryContextValue {
  const context = useContext(ShortcutRegistryContext);
  if (!context) {
    throw new Error(
      "useShortcutRegistry must be used within a ShortcutRegistryProvider.",
    );
  }
  return context;
}
