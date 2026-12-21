"use client";

import { useEffect, useRef } from "react";

import { useShortcutRegistry } from "@/hooks/useShortcutRegistry";
import type { ShortcutRegistration } from "@/lib/types/shortcut";

export function useShortcut(registration: ShortcutRegistration): void {
  const { register, updateHandler } = useShortcutRegistry();
  const {
    id,
    keys,
    displayKeys,
    label,
    group,
    order,
    enabled = true,
    allowRepeat = false,
    handler,
  } = registration;

  const latestHandlerRef = useRef(handler);
  const latestEnabledRef = useRef(enabled);
  const latestAllowRepeatRef = useRef(allowRepeat);

  useEffect(() => {
    latestHandlerRef.current = handler;
    latestEnabledRef.current = enabled;
    latestAllowRepeatRef.current = allowRepeat;
    updateHandler(id, handler, enabled, allowRepeat);
  }, [id, handler, enabled, allowRepeat, updateHandler]);

  const keysSignature = keys.join("\0");
  const displayKeysSignature = displayKeys?.join("\0") ?? "";

  useEffect(() => {
    const stableKeys = keysSignature ? keysSignature.split("\0") : [];
    const stableDisplayKeys = displayKeysSignature
      ? displayKeysSignature.split("\0")
      : undefined;

    return register({
      id,
      keys: stableKeys,
      displayKeys: stableDisplayKeys,
      label,
      group,
      order,
      enabled: latestEnabledRef.current,
      allowRepeat: latestAllowRepeatRef.current,
      handler: (event) => latestHandlerRef.current(event),
    });
  }, [id, keysSignature, displayKeysSignature, label, group, order, register]);
}
