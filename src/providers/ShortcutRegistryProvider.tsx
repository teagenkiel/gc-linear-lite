"use client";

import type React from "react";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  formatShortcutKey,
  matchesShortcutKey,
  shouldIgnoreGlobalShortcut,
} from "@/lib/shortcuts/keys";
import type {
  RegisteredShortcutMeta,
  ShortcutRegistration,
} from "@/lib/types/shortcut";

type StoredShortcut = {
  meta: RegisteredShortcutMeta;
  enabled: boolean;
  allowRepeat: boolean;
  handler: (event: KeyboardEvent) => void;
};

export type ShortcutRegistryContextValue = {
  shortcuts: ReadonlyArray<RegisteredShortcutMeta>;
  register: (registration: ShortcutRegistration) => () => void;
  updateHandler: (
    id: string,
    handler: (event: KeyboardEvent) => void,
    enabled: boolean,
    allowRepeat: boolean,
  ) => void;
};

export const ShortcutRegistryContext =
  createContext<ShortcutRegistryContextValue | null>(null);

type ShortcutRegistryProviderProps = {
  children: React.ReactNode;
};

function toMeta(registration: ShortcutRegistration): RegisteredShortcutMeta {
  return {
    id: registration.id,
    keys: registration.keys,
    displayKeys:
      registration.displayKeys ?? registration.keys.map(formatShortcutKey),
    label: registration.label,
    group: registration.group,
    order: registration.order ?? 100,
  };
}

export const ShortcutRegistryProvider: React.FC<
  ShortcutRegistryProviderProps
> = ({ children }) => {
  const entriesRef = useRef<Map<string, StoredShortcut>>(new Map());
  const [shortcuts, setShortcuts] = useState<
    ReadonlyArray<RegisteredShortcutMeta>
  >([]);

  const syncShortcutList = useCallback(() => {
    setShortcuts(
      Array.from(entriesRef.current.values(), (entry) => entry.meta),
    );
  }, []);

  const register = useCallback(
    (registration: ShortcutRegistration) => {
      const meta = toMeta(registration);
      const entry: StoredShortcut = {
        meta,
        enabled: registration.enabled ?? true,
        allowRepeat: registration.allowRepeat ?? false,
        handler: registration.handler,
      };

      entriesRef.current.set(registration.id, entry);
      syncShortcutList();

      return () => {
        if (entriesRef.current.get(registration.id) === entry) {
          entriesRef.current.delete(registration.id);
          syncShortcutList();
        }
      };
    },
    [syncShortcutList],
  );

  const updateHandler = useCallback(
    (
      id: string,
      handler: (event: KeyboardEvent) => void,
      enabled: boolean,
      allowRepeat: boolean,
    ) => {
      const existing = entriesRef.current.get(id);
      if (!existing) {
        return;
      }

      existing.handler = handler;
      existing.enabled = enabled;
      existing.allowRepeat = allowRepeat;
    },
    [],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (shouldIgnoreGlobalShortcut(event)) {
        return;
      }

      for (const entry of entriesRef.current.values()) {
        if (!entry.enabled) {
          continue;
        }

        const matched = entry.meta.keys.some((keySpec) =>
          matchesShortcutKey(event, keySpec),
        );
        if (matched) {
          if (event.repeat && !entry.allowRepeat) {
            event.preventDefault();
            return;
          }
          entry.handler(event);
          return;
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const value = useMemo<ShortcutRegistryContextValue>(
    () => ({
      shortcuts,
      register,
      updateHandler,
    }),
    [shortcuts, register, updateHandler],
  );

  return (
    <ShortcutRegistryContext.Provider value={value}>
      {children}
    </ShortcutRegistryContext.Provider>
  );
};
