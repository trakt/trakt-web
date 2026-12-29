import { useCanFollowPeople } from '$lib/sections/follow-people/useCanFollowPeople.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { FollowCardEntry } from './FollowCardEntry.ts';

const FOLLOW_CARD: FollowCardEntry = {
  key: 'follow-cast-crew',
  type: 'follow-card',
};

type WithFollowCardProps<T> = {
  list: Observable<T[]>;
  isLoading: Observable<boolean>;
  isCardVisible: (state: { isEmpty: boolean; isLoading: boolean }) => boolean;
};

export function withFollowCard<T>({
  list,
  isLoading,
  isCardVisible,
}: WithFollowCardProps<T>) {
  return {
    list: combineLatest([list, isLoading, useCanFollowPeople()]).pipe(
      map(([$list, $isLoading, $canFollow]): (T | FollowCardEntry)[] =>
        $canFollow &&
        isCardVisible({ isEmpty: $list.length === 0, isLoading: $isLoading })
          ? [FOLLOW_CARD, ...$list]
          : $list,
      ),
    ),
    isLoading,
  };
}
