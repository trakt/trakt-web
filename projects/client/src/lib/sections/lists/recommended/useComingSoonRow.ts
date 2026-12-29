import { useCanFollowPeople } from '$lib/sections/follow-people/useCanFollowPeople.ts';
import { combineLatest, map } from 'rxjs';
import type { ComingSoonRowEntry } from './_internal/ComingSoonRowEntry.ts';
import { hasListFilter } from './_internal/hasListFilter.ts';
import { useAnticipatedRecommendedList } from './useAnticipatedRecommendedList.ts';

const FOLLOW_CARD: ComingSoonRowEntry = {
  key: 'follow-cast-crew',
  type: 'follow-card',
};

export function useComingSoonRow(
  props: Parameters<typeof useAnticipatedRecommendedList>[0],
) {
  const { list, isLoading } = useAnticipatedRecommendedList(props);
  const isFiltered = hasListFilter(props);

  return {
    list: combineLatest([list, isLoading, useCanFollowPeople()]).pipe(
      map(([$list, $isLoading, $canFollow]): ComingSoonRowEntry[] => {
        const isWaiting = $isLoading && $list.length === 0;

        return $canFollow && !isFiltered && !isWaiting
          ? [FOLLOW_CARD, ...$list]
          : $list;
      }),
    ),
    isLoading,
  };
}
