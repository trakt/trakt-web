import { useCanFollowPeople } from '$lib/sections/follow-people/useCanFollowPeople.ts';
import { combineLatest, map } from 'rxjs';
import type { ComingSoonRowEntry } from './_internal/ComingSoonRowEntry.ts';
import { hasListFilter } from './_internal/hasListFilter.ts';
import { putFollowCardAfterFollowed } from './_internal/putFollowCardAfterFollowed.ts';
import { useComingSoonList } from './useComingSoonList.ts';

export function useComingSoonRow(
  props: Parameters<typeof useComingSoonList>[0],
) {
  const { list, isLoading } = useComingSoonList(props);
  const isFiltered = hasListFilter(props);

  return {
    list: combineLatest([list, isLoading, useCanFollowPeople()]).pipe(
      map(([$list, $isLoading, $canFollow]): ComingSoonRowEntry[] => {
        const isWaiting = $isLoading && $list.length === 0;

        return $canFollow && !isFiltered && !isWaiting
          ? putFollowCardAfterFollowed($list)
          : $list;
      }),
    ),
    isLoading,
  };
}
