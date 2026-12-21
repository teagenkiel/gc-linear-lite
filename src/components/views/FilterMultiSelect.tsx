"use client";

import { ChevronDown } from "lucide-react";
import type React from "react";
import { Fragment } from "react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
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
  heading?: string;
  muted?: boolean;
  options: ReadonlyArray<FilterOption<T>>;
};

type FilterMultiSelectProps<T extends string | number> = {
  label: string;
  selectedValues: ReadonlyArray<T>;
  groups: ReadonlyArray<FilterOptionGroup<T>>;
  onToggle: (value: T) => void;
};

export function FilterMultiSelect<T extends string | number>({
  label,
  selectedValues,
  groups,
  onToggle,
}: FilterMultiSelectProps<T>): React.ReactElement {
  const nonEmptyGroups = groups.filter((group) => group.options.length > 0);
  const labelByValue = new Map<T, string>();
  for (const group of nonEmptyGroups) {
    for (const option of group.options) {
      labelByValue.set(option.value, option.label);
    }
  }

  let buttonText = label;
  if (selectedValues.length === 1) {
    const singleValue = selectedValues[0];
    const singleLabel =
      singleValue !== undefined
        ? (labelByValue.get(singleValue) ?? String(singleValue))
        : "";
    buttonText = `${label}: ${singleLabel}`;
  } else if (selectedValues.length > 1) {
    buttonText = `${label}: ${selectedValues.length}`;
  }

  const isActive = selectedValues.length > 0;

  return (
    <DropdownMenu>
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

      <DropdownMenuContent align="start">
        {nonEmptyGroups.map((group, groupIndex) => (
          <Fragment key={group.id}>
            {groupIndex > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuGroup>
              {group.heading ? (
                <DropdownMenuLabel className="text-text-disabled">
                  {group.heading}
                </DropdownMenuLabel>
              ) : null}
              {group.options.map((option) => {
                const isChecked = selectedValues.includes(option.value);
                return (
                  <DropdownMenuCheckboxItem
                    key={String(option.value)}
                    checked={isChecked}
                    onCheckedChange={() => onToggle(option.value)}
                    onSelect={(event) => event.preventDefault()}
                    className={group.muted ? "text-text-secondary" : undefined}
                  >
                    <span className="gap-xs flex min-w-0 items-center">
                      {option.icon ?? null}
                      <span className="truncate">{option.label}</span>
                    </span>
                  </DropdownMenuCheckboxItem>
                );
              })}
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
