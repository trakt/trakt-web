import { getAdditionalKeys } from '../getAdditionalKeys.ts';
import type { Filter, FilterKey } from '../models/Filter.ts';

export const toFilterKeys = (filter: Filter): ReadonlyArray<FilterKey> => [
  filter.key,
  ...getAdditionalKeys(filter).map(({ key }) => key),
];
