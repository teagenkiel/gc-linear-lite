"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import { isTaskFiltersEmpty } from "@/lib/filters/specs";
import {
  parseTaskFiltersFromSearchParams,
  serializeTaskFiltersToSearchParams,
} from "@/lib/filters/url";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import { EMPTY_TASK_FILTERS } from "@/lib/types/filter";

export function useTaskFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => parseTaskFiltersFromSearchParams(searchParams),
    [searchParams],
  );

  const hasActiveFilters = !isTaskFiltersEmpty(filters);

  const setFilters = useCallback(
    (nextFilters: TaskFilters) => {
      const currentQuery = searchParams.toString();
      const nextParams = serializeTaskFiltersToSearchParams(
        searchParams,
        nextFilters,
      );
      const nextQuery = nextParams.toString();

      if (nextQuery === currentQuery) {
        return;
      }

      const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      router.push(nextUrl, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const toggleFilterValue = useCallback(
    <K extends TaskFilterFieldKey>(field: K, value: TaskFilters[K][number]) => {
      const currentValues = filters[field] as ReadonlyArray<
        TaskFilters[K][number]
      >;
      const exists = currentValues.includes(value);
      const nextValues = exists
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      setFilters({
        ...filters,
        [field]: nextValues,
      });
    },
    [filters, setFilters],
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
