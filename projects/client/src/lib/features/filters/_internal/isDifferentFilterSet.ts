import type { StoredFilter } from '../useStoredFilters.ts';
import { FILTER_KEYS } from '../filterKeys.ts';
import type { FilterKey } from '../models/Filter.ts';

export function isDifferentFilterSet(
  filters: StoredFilter,
  searchParams: URLSearchParams,
) {
  const filterParams = Array.from(searchParams.entries()).filter(([key]) =>
    FILTER_KEYS.includes(key as FilterKey),
  );

  const currentFilters = Object.fromEntries(filterParams);

  return (
    Object.keys(filters).length !== filterParams.length ||
    Object.entries(filters).some(
      ([key, value]) => currentFilters[key] !== value,
    )
  );
}
