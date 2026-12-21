"use client";

import { Check } from "lucide-react";
import type React from "react";
import { useEffect, useId, useRef, useState } from "react";

import { Keycap } from "@/components/primitives/Keycap";
import { useDialog } from "@/hooks/useDialog";
import { formatShortcutKey, matchesShortcutKey } from "@/lib/shortcuts/keys";
import { cn } from "@/lib/utils";

export type PickerOption<T extends string = string> = {
  id: T;
  label: string;
  meta?: string;
  leading?: React.ReactNode;
  shortcutKey?: string;
  shortcutDisplay?: string;
  checked?: boolean;
  disabled?: boolean;
  disabledReason?: string;
};

type PickerListProps<T extends string = string> = {
  options: ReadonlyArray<PickerOption<T>>;
  initialHighlightedId?: T | null;
  listLabel: string;
  onSelect: (optionId: T) => void;
};

function findInitialIndex<T extends string>(
  options: ReadonlyArray<PickerOption<T>>,
  initialHighlightedId?: T | null,
): number {
  if (initialHighlightedId) {
    const index = options.findIndex(
      (option) => option.id === initialHighlightedId && !option.disabled,
    );
    if (index !== -1) {
      return index;
    }
  }

  return options.findIndex((option) => !option.disabled);
}

function stepEnabledIndex<T extends string>(
  options: ReadonlyArray<PickerOption<T>>,
  currentIndex: number,
  direction: 1 | -1,
): number {
  const count = options.length;
  if (count === 0) {
    return -1;
  }

  const start =
    currentIndex >= 0 && currentIndex < count
      ? currentIndex
      : direction === 1
        ? -1
        : count;

  for (let step = 1; step <= count; step += 1) {
    const candidate = (start + direction * step + count) % count;
    if (!options[candidate]?.disabled) {
      return candidate;
    }
  }

  return -1;
}

export function PickerList<T extends string = string>({
  options,
  initialHighlightedId,
  listLabel,
  onSelect,
}: PickerListProps<T>): React.ReactElement {
  const baseId = useId();
  const { closeDialog } = useDialog();
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    findInitialIndex(options, initialHighlightedId),
  );

  const activeIndex =
    highlightedIndex >= 0 &&
    highlightedIndex < options.length &&
    !options[highlightedIndex]?.disabled
      ? highlightedIndex
      : findInitialIndex(options, initialHighlightedId);

  useEffect(() => {
    if (activeIndex >= 0) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  function commit(option: PickerOption<T>): void {
    if (option.disabled) {
      return;
    }
    onSelect(option.id);
    closeDialog({ force: true });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const next = stepEnabledIndex(options, activeIndex, direction);
      if (next !== -1) {
        setHighlightedIndex(next);
      }
      return;
    }

    if (event.key === "Enter") {
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      const current = options[activeIndex];
      if (current) {
        commit(current);
      }
      return;
    }

    if (event.repeat) {
      return;
    }

    const shortcutOption = options.find(
      (option) =>
        option.shortcutKey !== undefined &&
        matchesShortcutKey(event.nativeEvent, option.shortcutKey),
    );
    if (shortcutOption) {
      event.preventDefault();
      commit(shortcutOption);
    }
  }

  const activeDescendantId =
    activeIndex >= 0 ? `${baseId}-option-${activeIndex}` : undefined;

  return (
    <div
      role="listbox"
      tabIndex={0}
      aria-label={listLabel}
      aria-activedescendant={activeDescendantId}
      onKeyDown={handleKeyDown}
      className="space-y-xs focus-visible:outline-focus max-h-80 overflow-y-auto rounded-md p-0.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {options.map((option, index) => {
        const isHighlighted = index === activeIndex;
        const isDisabled = Boolean(option.disabled);
        const shortcutLabel =
          option.shortcutDisplay ??
          (option.shortcutKey
            ? formatShortcutKey(option.shortcutKey)
            : undefined);

        return (
          <div
            key={option.id}
            ref={(element) => {
              optionRefs.current[index] = element;
            }}
            id={`${baseId}-option-${index}`}
            role="option"
            aria-selected={isHighlighted}
            aria-disabled={isDisabled || undefined}
            onMouseMove={() => {
              if (!isDisabled && highlightedIndex !== index) {
                setHighlightedIndex(index);
              }
            }}
            onClick={() => commit(option)}
            className={cn(
              "gap-sm px-sm py-sm flex items-center justify-between rounded-md transition-colors duration-150 ease-out select-none",
              isDisabled && "text-text-disabled cursor-not-allowed opacity-70",
              !isDisabled &&
                isHighlighted &&
                "bg-accent-soft text-accent-ink cursor-pointer",
              !isDisabled &&
                !isHighlighted &&
                "text-on-surface hover:bg-surface-muted cursor-pointer",
            )}
          >
            <div className="gap-sm flex min-w-0 flex-1 items-center">
              {option.leading ? (
                <span className="flex shrink-0 items-center">
                  {option.leading}
                </span>
              ) : null}

              <div className="min-w-0 flex-1">
                <div className="gap-sm flex items-center">
                  <span className="text-body-md truncate font-medium">
                    {option.label}
                  </span>
                  {option.meta ? (
                    <span
                      className={cn(
                        "text-mono-sm shrink-0 font-mono",
                        isHighlighted
                          ? "text-accent-ink/80"
                          : "text-text-secondary",
                      )}
                    >
                      {option.meta}
                    </span>
                  ) : null}
                </div>

                {isDisabled && option.disabledReason ? (
                  <p className="text-caption text-text-disabled truncate">
                    {option.disabledReason}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="gap-sm flex shrink-0 items-center">
              {option.checked ? (
                <>
                  <Check
                    aria-hidden="true"
                    className="text-accent-ink h-4 w-4 shrink-0"
                  />
                  <span className="sr-only">(current)</span>
                </>
              ) : null}

              {shortcutLabel ? <Keycap>{shortcutLabel}</Keycap> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
