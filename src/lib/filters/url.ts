import {
  TASK_FILTER_FIELD_SPECS,
  filterValidAssignees,
} from "@/lib/filters/specs";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import { TASK_FILTER_FIELD_ORDER } from "@/lib/types/filter";

type SearchParamsLike = Pick<URLSearchParams, "getAll" | "toString">;

export type ParseTaskFiltersOptions = {
  validAssigneeIds?: ReadonlySet<string>;
};

function parseFieldFromSearchParams<K extends TaskFilterFieldKey>(
  searchParams: SearchParamsLike,
  key: K,
): Array<TaskFilters[K][number]> {
  const spec = TASK_FILTER_FIELD_SPECS[key];
  const parsedValues = new Set<TaskFilters[K][number]>();

  for (const entry of searchParams.getAll(key)) {
    for (const token of entry.split(",")) {
      const parsed = spec.parseToken(token);
      if (parsed !== null) {
        parsedValues.add(parsed);
      }
    }
  }

  return Array.from(parsedValues);
}

export function parseTaskFiltersFromSearchParams(
  searchParams: SearchParamsLike,
  options?: ParseTaskFiltersOptions,
): TaskFilters {
  return {
    assignee: filterValidAssignees(
      parseFieldFromSearchParams(searchParams, "assignee"),
      options?.validAssigneeIds,
    ),
    priority: parseFieldFromSearchParams(searchParams, "priority"),
    points: parseFieldFromSearchParams(searchParams, "points"),
    type: parseFieldFromSearchParams(searchParams, "type"),
  };
}

function serializeFieldToSearchParams<K extends TaskFilterFieldKey>(
  params: URLSearchParams,
  key: K,
  filters: TaskFilters,
): void {
  const spec = TASK_FILTER_FIELD_SPECS[key];
  const values = filters[key];
  params.delete(key);

  if (values.length > 0) {
    const tokens = values.map((value) => spec.formatToken(value)).toSorted();
    params.set(key, tokens.join(","));
  }
}

export function serializeTaskFiltersToSearchParams(
  currentSearchParams: SearchParamsLike,
  filters: TaskFilters,
): URLSearchParams {
  const nextParams = new URLSearchParams(currentSearchParams.toString());

  for (const key of TASK_FILTER_FIELD_ORDER) {
    serializeFieldToSearchParams(nextParams, key, filters);
  }

  return nextParams;
}
