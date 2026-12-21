"use client";

import { ChevronDown } from "lucide-react";
import type React from "react";
import { Fragment } from "react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/primitives/DropdownMenu";
import { cn } from "@/lib/utils";

export type FilterOption<T extends string | number> = {
  value: T;
  label: string;
  icon?: React.ReactNode;
};

export type FilterOptionGroup<T extends string | number> = {
  id: string;
  options: ReadonlyArray<FilterOption<T>>;
};

type FilterMultiSelectProps<T extends string | number> = {
  label: string;
  selectedValues: ReadonlyArray<T>;
  groups: ReadonlyArray<FilterOptionGroup<T>>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
  onToggle: (value: T) => void;
};

function formatFilterButtonLabel<T extends string | number>(
  label: string,
  selectedValues: ReadonlyArray<T>,
  groups: ReadonlyArray<FilterOptionGroup<T>>,
): string {
  if (selectedValues.length === 0) {
    return label;
  }

  if (selectedValues.length > 1) {
    return `${label}: ${selectedValues.length}`;
  }

  const singleValue = selectedValues[0];
  if (singleValue === undefined) {
    return label;
  }

  for (const group of groups) {
    const matched = group.options.find(
      (option) => option.value === singleValue,
    );
    if (matched) {
      return `${label}: ${matched.label}`;
    }
  }

  return `${label}: ${String(singleValue)}`;
}

export function FilterMultiSelect<T extends string | number>({
  label,
  selectedValues,
  groups,
  open,
  onOpenChange,
  onCloseAutoFocus,
  onToggle,
}: FilterMultiSelectProps<T>): React.ReactElement {
  const nonEmptyGroups = groups.filter((group) => group.options.length > 0);
  const buttonText = formatFilterButtonLabel(
    label,
    selectedValues,
    nonEmptyGroups,
  );
  const isActive = selectedValues.length > 0;

  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "gap-xs px-sm text-label-sm inline-flex h-8 max-w-56 shrink-0 items-center rounded-md border transition-colors duration-150 ease-out",
            isActive
              ? "border-accent-ink bg-accent-soft text-accent-ink hover:bg-accent-soft"
              : "border-border-control bg-surface text-on-surface hover:bg-surface-muted",
          )}
        >
          <span className="truncate">{buttonText}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              isActive ? "text-accent-ink" : "text-text-secondary",
            )}
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" onCloseAutoFocus={onCloseAutoFocus}>
        {nonEmptyGroups.map((group, groupIndex) => (
          <Fragment key={group.id}>
            {groupIndex > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuGroup>
              {group.options.map((option) => (
                <DropdownMenuCheckboxItem
                  key={String(option.value)}
                  checked={selectedValues.includes(option.value)}
                  onCheckedChange={() => onToggle(option.value)}
                  onSelect={(event) => event.preventDefault()}
                >
                  <span className="gap-xs flex min-w-0 items-center">
                    {option.icon ?? null}
                    <span className="truncate">{option.label}</span>
                  </span>
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
