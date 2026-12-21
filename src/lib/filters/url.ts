import {
  TASK_FILTER_FIELD_SPECS,
  canonicalizeTaskFilters,
} from "@/lib/filters/specs";
import { taskFiltersSchema } from "@/lib/schemas/filter";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import {
  EMPTY_TASK_FILTERS,
  TASK_FILTER_FIELD_ORDER,
} from "@/lib/types/filter";

type SearchParamsLike = Pick<URLSearchParams, "getAll" | "toString">;

function parseFieldFromSearchParams<K extends TaskFilterFieldKey>(
  searchParams: SearchParamsLike,
  key: K,
): TaskFilters[K] {
  const spec = TASK_FILTER_FIELD_SPECS[key];
  const rawEntries = searchParams.getAll(spec.paramName);
  const parsedValues: Array<TaskFilters[K][number]> = [];

  for (const entry of rawEntries) {
    for (const token of entry.split(",")) {
      const parsed = spec.parseToken(token);
      if (parsed !== null) {
        parsedValues.push(parsed);
      }
    }
  }

  return spec.canonicalize(parsedValues);
}

export function parseTaskFiltersFromSearchParams(
  searchParams: SearchParamsLike,
): TaskFilters {
  const candidate = {
    assignee: parseFieldFromSearchParams(searchParams, "assignee"),
    priority: parseFieldFromSearchParams(searchParams, "priority"),
    points: parseFieldFromSearchParams(searchParams, "points"),
  };

  const validated = taskFiltersSchema.safeParse(candidate);
  return validated.success
    ? canonicalizeTaskFilters(validated.data)
    : EMPTY_TASK_FILTERS;
}

function serializeFieldToSearchParams<K extends TaskFilterFieldKey>(
  params: URLSearchParams,
  key: K,
  canonical: TaskFilters,
): void {
  const spec = TASK_FILTER_FIELD_SPECS[key];
  const values = canonical[key];
  params.delete(spec.paramName);

  if (values.length > 0) {
    params.set(
      spec.paramName,
      values.map((value) => spec.formatToken(value)).join(","),
    );
  }
}

export function serializeTaskFiltersToSearchParams(
  currentSearchParams: SearchParamsLike,
  filters: TaskFilters,
): URLSearchParams {
  const nextParams = new URLSearchParams(currentSearchParams.toString());
  const canonical = canonicalizeTaskFilters(filters);

  for (const key of TASK_FILTER_FIELD_ORDER) {
    serializeFieldToSearchParams(nextParams, key, canonical);
  }

  return nextParams;
}
