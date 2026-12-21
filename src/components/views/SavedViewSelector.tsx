"use client";

import { Bookmark, Check, ChevronDown, Plus, Trash2 } from "lucide-react";
import type React from "react";
import { useRef } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/primitives/DropdownMenu";
import { isOptimisticSavedView } from "@/lib/saved-views/optimistic";
import type { TaskFilters } from "@/lib/types/filter";
import { EMPTY_TASK_FILTERS } from "@/lib/types/filter";
import type { ActiveSavedViewState, SavedView } from "@/lib/types/saved-view";
import { cn } from "@/lib/utils";

type SavedViewSelectorProps = {
  savedViews: ReadonlyArray<SavedView>;
  activeState: ActiveSavedViewState | null;
  isLoading: boolean;
  hasLoadError: boolean;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  onSelectFilters: (filters: TaskFilters) => void;
  onRequestSaveView: () => void;
  onDeleteView: (view: SavedView) => void;
};

function getTriggerLabel(
  activeState: ActiveSavedViewState | null,
  isLoading: boolean,
): string {
  if (activeState === null) {
    return isLoading ? "Loading view…" : "Views";
  }

  switch (activeState.kind) {
    case "all":
      return "All tasks";
    case "saved":
      return activeState.view.name;
    case "custom":
      return "Custom";
  }
}

export const SavedViewSelector: React.FC<SavedViewSelectorProps> = ({
  savedViews,
  activeState,
  isLoading,
  hasLoadError,
  triggerRef,
  onSelectFilters,
  onRequestSaveView,
  onDeleteView,
}) => {
  const openingSaveDialogRef = useRef(false);

  const triggerLabel = getTriggerLabel(activeState, isLoading);
  const isSavedViewActive = activeState?.kind === "saved";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          aria-label={`View: ${triggerLabel}`}
          aria-busy={activeState === null && isLoading ? true : undefined}
          className={cn(
            "gap-xs px-sm text-label-sm inline-flex h-8 max-w-56 shrink-0 items-center rounded-md border transition-colors duration-150 ease-out",
            isSavedViewActive
              ? "border-accent-ink bg-accent-soft text-accent-ink hover:bg-accent-soft"
              : "border-border-control bg-surface text-on-surface hover:bg-surface-muted",
          )}
        >
          <Bookmark
            aria-hidden="true"
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              isSavedViewActive ? "text-accent-ink" : "text-text-secondary",
            )}
          />
          <span className="truncate">{triggerLabel}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              isSavedViewActive ? "text-accent-ink" : "text-text-secondary",
            )}
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="min-w-[14rem]"
        onCloseAutoFocus={(event) => {
          if (openingSaveDialogRef.current) {
            event.preventDefault();
            openingSaveDialogRef.current = false;
          }
        }}
      >
        <DropdownMenuGroup>
          <DropdownMenuItem
            onSelect={() => onSelectFilters(EMPTY_TASK_FILTERS)}
            className="justify-between"
          >
            <span className="truncate">All tasks</span>
            {activeState?.kind === "all" ? (
              <Check
                aria-hidden="true"
                className="text-accent-ink h-4 w-4 shrink-0"
              />
            ) : null}
          </DropdownMenuItem>

          {savedViews.map((view) => {
            const isActive =
              activeState?.kind === "saved" && activeState.view.id === view.id;
            const isOptimistic = isOptimisticSavedView(view);

            return (
              <div
                key={view.id}
                className="gap-xs flex items-center justify-between"
              >
                <DropdownMenuItem
                  onSelect={() => onSelectFilters(view.filters)}
                  className="min-w-0 flex-1 justify-between"
                >
                  <span className="truncate">{view.name}</span>
                  {isActive ? (
                    <Check
                      aria-hidden="true"
                      className="text-accent-ink h-4 w-4 shrink-0"
                    />
                  ) : null}
                </DropdownMenuItem>

                <DropdownMenuItem
                  asChild
                  disabled={isOptimistic}
                  onSelect={() => {
                    if (!isOptimistic) {
                      onDeleteView(view);
                    }
                  }}
                >
                  <button
                    type="button"
                    aria-label={`Delete view ${view.name}`}
                    disabled={isOptimistic}
                    className="text-text-secondary data-[highlighted]:bg-error-surface data-[highlighted]:text-error-ink focus-visible:outline-focus inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md p-0 transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
                  >
                    <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </DropdownMenuItem>
              </div>
            );
          })}

          {isLoading && savedViews.length === 0 ? (
            <p className="px-sm py-xs text-caption text-text-secondary">
              Loading saved views…
            </p>
          ) : null}

          {hasLoadError && savedViews.length === 0 ? (
            <p className="px-sm py-xs text-caption text-error-ink">
              Could not load saved views
            </p>
          ) : null}
        </DropdownMenuGroup>

        {activeState?.kind === "custom" ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                openingSaveDialogRef.current = true;
                onRequestSaveView();
              }}
            >
              <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Save view</span>
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
