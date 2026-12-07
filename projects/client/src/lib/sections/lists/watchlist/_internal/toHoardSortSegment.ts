import type { SortBy } from '$lib/sections/lists/user/models/SortBy.ts';
import type { HoardSortSegment } from './HoardSortSegment.ts';
import type { SortDirection } from '$lib/sections/lists/user/models/SortDirection.ts';

export function toHoardSortSegment({
  sortBy,
  sortHow,
}: {
  sortBy?: SortBy;
  sortHow?: SortDirection;
}): HoardSortSegment {
  if (sortBy === 'for_you') return 'for-you';
  if (sortBy === 'cleanup') return 'clean-up';
  if (sortBy === 'runtime' && sortHow === 'asc') return 'shortest';
  return 'all';
}
