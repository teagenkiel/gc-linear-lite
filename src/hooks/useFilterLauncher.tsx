"use client";

import { useCallback, useRef, useState } from "react";

import type { PickerOption } from "@/components/primitives/PickerList";
import { PickerList } from "@/components/primitives/PickerList";
import { useDialog } from "@/hooks/useDialog";
import { useShortcut } from "@/hooks/useShortcut";
import type { TaskFilterFieldKey } from "@/lib/types/filter";
import { ShortcutGroup } from "@/lib/types/shortcut";

export type FilterDropdownTarget = TaskFilterFieldKey | "saved-views";
type FilterLauncherAction = FilterDropdownTarget | "clear";

type UseFilterLauncherOptions = {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onReturnFocusToGrid: () => boolean;
};

const FILTER_DROPDOWN_OPTIONS: ReadonlyArray<
  PickerOption<FilterLauncherAction>
> = [
  { id: "assignee", label: "Assignee", shortcutKey: "a" },
  { id: "priority", label: "Priority", shortcutKey: "p" },
  { id: "points", label: "Points", shortcutKey: "Shift+P" },
  { id: "type", label: "Task Type", shortcutKey: "t" },
  { id: "saved-views", label: "Saved views", shortcutKey: "v" },
];

function buildFilterLauncherOptions(
  hasActiveFilters: boolean,
): Array<PickerOption<FilterLauncherAction>> {
  return [
    ...FILTER_DROPDOWN_OPTIONS,
    {
      id: "clear",
      label: "Clear filters",
      shortcutKey: "c",
      meta: hasActiveFilters ? undefined : "No active filters",
    },
  ];
}

export function useFilterLauncher({
  hasActiveFilters,
  onClearFilters,
  onReturnFocusToGrid,
}: UseFilterLauncherOptions) {
  const { openDialog } = useDialog();
  const [openFilterMenu, setOpenFilterMenu] =
    useState<FilterDropdownTarget | null>(null);
  const pendingDropdownRef = useRef<FilterDropdownTarget | null>(null);
  const openedViaLauncherRef = useRef(false);

  function handleSelectAction(action: FilterLauncherAction): void {
    if (action === "clear") {
      pendingDropdownRef.current = null;
      onClearFilters();
      return;
    }

    pendingDropdownRef.current = action;

    // Wait for the picker dialog to finish closing before opening the dropdown,
    // otherwise Radix's focus restoration will dismiss the dropdown.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const target = pendingDropdownRef.current;
        pendingDropdownRef.current = null;
        if (!target) {
          return;
        }

        openedViaLauncherRef.current = true;
        setOpenFilterMenu(target);
      });
    });
  }

  useShortcut({
    id: "filter-launcher",
    keys: ["f"],
    label: "Filter launcher",
    group: ShortcutGroup.Navigate,
    order: 30,
    handler: (event) => {
      event.preventDefault();
      pendingDropdownRef.current = null;

      openDialog({
        key: "filter-launcher",
        title: "Filter tasks",
        description:
          "Choose a filter dropdown to open, or clear active filters.",
        size: "md",
        contentClassName: "p-lg gap-md",
        titleClassName: "text-title-sm",
        shouldSuppressReturnFocus: () => pendingDropdownRef.current !== null,
        content: (
          <PickerList
            options={buildFilterLauncherOptions(hasActiveFilters)}
            initialHighlightedId="assignee"
            listLabel="Filter tasks"
            onSelect={handleSelectAction}
          />
        ),
      });
    },
  });

  const handleMenuCloseAutoFocus = useCallback(
    (event: Event) => {
      if (!openedViaLauncherRef.current) {
        return;
      }

      openedViaLauncherRef.current = false;
      if (onReturnFocusToGrid()) {
        event.preventDefault();
      }
    },
    [onReturnFocusToGrid],
  );

  const openFilterField: TaskFilterFieldKey | null =
    openFilterMenu && openFilterMenu !== "saved-views" ? openFilterMenu : null;
  const isSavedViewMenuOpen = openFilterMenu === "saved-views";

  const handleOpenFilterFieldChange = useCallback(
    (field: TaskFilterFieldKey | null) => {
      if (field !== null) {
        openedViaLauncherRef.current = false;
      }
      setOpenFilterMenu(field);
    },
    [],
  );

  const handleSavedViewMenuOpenChange = useCallback((nextOpen: boolean) => {
    if (nextOpen) {
      openedViaLauncherRef.current = false;
      setOpenFilterMenu("saved-views");
      return;
    }

    setOpenFilterMenu((current) =>
      current === "saved-views" ? null : current,
    );
  }, []);

  return {
    openFilterField,
    isSavedViewMenuOpen,
    onOpenFilterFieldChange: handleOpenFilterFieldChange,
    onSavedViewMenuOpenChange: handleSavedViewMenuOpenChange,
    onMenuCloseAutoFocus: handleMenuCloseAutoFocus,
  };
}
