"use client";

import { ChevronRight } from "lucide-react";
import type React from "react";
import { useId, useState } from "react";

import { cn } from "@/lib/utils";

type CollapsibleSectionProps = {
  title: string;
  count?: number;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  contentClassName?: string;
  children: React.ReactNode;
};

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  count,
  defaultExpanded = true,
  expanded,
  onExpandedChange,
  contentClassName,
  children,
}) => {
  const [uncontrolledExpanded, setUncontrolledExpanded] =
    useState(defaultExpanded);
  const headingId = useId();
  const contentId = useId();

  const isExpanded = expanded ?? uncontrolledExpanded;

  function handleToggle(): void {
    const nextExpanded = !isExpanded;
    if (expanded === undefined) {
      setUncontrolledExpanded(nextExpanded);
    }
    onExpandedChange?.(nextExpanded);
  }

  return (
    <section
      aria-labelledby={headingId}
      className="border-border bg-surface rounded-lg border"
    >
      <div
        className={cn(
          "px-md py-sm flex items-center justify-between",
          isExpanded && "border-border border-b",
        )}
      >
        <h2 id={headingId} className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={isExpanded ? contentId : undefined}
            onClick={handleToggle}
            className="gap-xs text-title-sm text-on-surface hover:bg-surface-muted -mx-xs px-xs py-xs inline-flex items-center rounded-md transition-colors duration-150 ease-out"
          >
            <ChevronRight
              aria-hidden="true"
              className={cn(
                "text-text-secondary h-4 w-4 shrink-0 transition-transform duration-150 ease-out",
                isExpanded && "rotate-90",
              )}
            />
            <span>{title}</span>
            {count !== undefined ? (
              <span className="bg-surface-muted px-sm text-caption text-text-secondary ml-xs rounded-full py-0.5 tabular-nums">
                {count}
              </span>
            ) : null}
          </button>
        </h2>
      </div>

      {isExpanded ? (
        <div
          id={contentId}
          className={cn("p-md overflow-x-auto", contentClassName)}
        >
          {children}
        </div>
      ) : null}
    </section>
  );
};
