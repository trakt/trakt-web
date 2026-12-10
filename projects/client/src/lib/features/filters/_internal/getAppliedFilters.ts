import { FILTERS } from './constants.ts';
import { toFilterKeys } from './toFilterKeys.ts';

type AppliedFilter = (typeof FILTERS)[number];

export function getAppliedFilters(
  params: URLSearchParams,
): ReadonlyArray<AppliedFilter> {
  return FILTERS.filter((filter) =>
    toFilterKeys(filter).some((key) => Boolean(params.get(key))),
  );
}
