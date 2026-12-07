import type { SortBy } from '../models/SortBy.ts';

export function isVipPickSort(sortBy?: SortBy | string): boolean {
  return sortBy === 'for_you' || sortBy === 'cleanup';
}
