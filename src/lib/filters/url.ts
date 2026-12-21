import {
  TASK_FILTER_FIELD_SPECS,
  canonicalizeTaskFilters,
} from "@/lib/filters/specs";
import type { TaskFilterFieldKey, TaskFilters } from "@/lib/types/filter";
import {
  TASK_FILTER_FIELD_ORDER,
  UNASSIGNED_FILTER_VALUE,
} from "@/lib/types/filter";

type SearchParamsLike = Pick<URLSearchParams, "getAll" | "toString">;

export type ParseTaskFiltersOptions = {
  validAssigneeIds?: ReadonlySet<string>;
};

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
  options?: ParseTaskFiltersOptions,
): TaskFilters {
  const rawAssignees = parseFieldFromSearchParams(searchParams, "assignee");
  const validAssigneeIds = options?.validAssigneeIds;
  const assignee = validAssigneeIds
    ? rawAssignees.filter(
        (id) => id === UNASSIGNED_FILTER_VALUE || validAssigneeIds.has(id),
      )
    : rawAssignees;

  return {
    assignee,
    priority: parseFieldFromSearchParams(searchParams, "priority"),
    points: parseFieldFromSearchParams(searchParams, "points"),
  };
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
