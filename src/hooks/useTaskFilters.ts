"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import { isTaskFiltersEmpty } from "@/lib/filters/specs";
import {
  parseTaskFiltersFromSearchParams,
  serializeTaskFiltersToSearchParams,
} from "@/lib/filters/url";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import {
  EMPTY_TASK_FILTERS,
  UNASSIGNED_FILTER_VALUE,
} from "@/lib/types/filter";
import type { TeamMember } from "@/lib/types/team";

export function useTaskFilters(members?: ReadonlyArray<TeamMember>) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const validAssigneeIds = useMemo(
    () => (members ? new Set(members.map((member) => member.id)) : undefined),
    [members],
  );

  const filters = useMemo(
    () => parseTaskFiltersFromSearchParams(searchParams, { validAssigneeIds }),
    [searchParams, validAssigneeIds],
  );

  const hasActiveFilters = !isTaskFiltersEmpty(filters);

  const setFilters = useCallback(
    (nextFilters: TaskFilters) => {
      const sanitizedFilters = validAssigneeIds
        ? {
            ...nextFilters,
            assignee: nextFilters.assignee.filter(
              (id) =>
                id === UNASSIGNED_FILTER_VALUE || validAssigneeIds.has(id),
            ),
          }
        : nextFilters;

      const currentParams = new URLSearchParams(window.location.search);
      const currentQuery = currentParams.toString();
      const nextParams = serializeTaskFiltersToSearchParams(
        currentParams,
        sanitizedFilters,
      );
      const nextQuery = nextParams.toString();

      if (nextQuery === currentQuery) {
        return;
      }

      const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      window.history.pushState(null, "", nextUrl);
    },
    [pathname, validAssigneeIds],
  );

  const toggleFilterValue = useCallback(
    <K extends TaskFilterFieldKey>(field: K, value: TaskFilters[K][number]) => {
      const currentFilters = parseTaskFiltersFromSearchParams(
        new URLSearchParams(window.location.search),
        { validAssigneeIds },
      );
      const currentValues = currentFilters[field] as ReadonlyArray<
        TaskFilters[K][number]
      >;
      const exists = currentValues.includes(value);
      const nextValues = exists
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      setFilters({
        ...currentFilters,
        [field]: nextValues,
      });
    },
    [setFilters, validAssigneeIds],
  );

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_TASK_FILTERS);
  }, [setFilters]);

  return {
    filters,
    hasActiveFilters,
    setFilters,
    toggleFilterValue,
    clearFilters,
  };
}
