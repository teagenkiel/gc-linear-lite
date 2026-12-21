"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import { isTaskFiltersEmpty } from "@/lib/filters/specs";
import {
  parseTaskFiltersFromSearchParams,
  serializeTaskFiltersToSearchParams,
} from "@/lib/filters/url";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import { EMPTY_TASK_FILTERS } from "@/lib/types/filter";
import type { TaskAssignee } from "@/lib/types/task";

export function useTaskFilters(knownUsers?: ReadonlyArray<TaskAssignee>) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const validAssigneeIds = useMemo(
    () => (knownUsers ? new Set(knownUsers.map((user) => user.id)) : undefined),
    [knownUsers],
  );

  const filters = useMemo(
    () => parseTaskFiltersFromSearchParams(searchParams, { validAssigneeIds }),
    [searchParams, validAssigneeIds],
  );

  const hasActiveFilters = !isTaskFiltersEmpty(filters);

  const setFilters = useCallback(
    (nextFilters: TaskFilters) => {
      const currentParams = new URLSearchParams(window.location.search);
      const currentQuery = currentParams.toString();
      const nextParams = serializeTaskFiltersToSearchParams(
        currentParams,
        nextFilters,
      );
      const nextQuery = nextParams.toString();

      if (nextQuery === currentQuery) {
        return;
      }

      const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      window.history.pushState(null, "", nextUrl);
    },
    [pathname],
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
