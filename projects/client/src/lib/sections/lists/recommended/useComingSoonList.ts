import { useFollowedPeopleTitles } from '$lib/sections/follow-people/useFollowedPeopleTitles.ts';
import { combineLatest, map, of } from 'rxjs';
import { hasListFilter } from './_internal/hasListFilter.ts';
import { putFollowedFirst } from './_internal/putFollowedFirst.ts';
import { useAnticipatedRecommendedList } from './useAnticipatedRecommendedList.ts';

type ComingSoonListProps = Parameters<typeof useAnticipatedRecommendedList>[0];

export function useComingSoonList(props: ComingSoonListProps) {
  const recommended = useAnticipatedRecommendedList(props);
  const followed = hasListFilter(props)
    ? of({ titles: [], isLoading: false })
    : useFollowedPeopleTitles({ type: props.type });

  return {
    ...recommended,
    list: combineLatest([followed, recommended.list]).pipe(
      map(([{ titles, isLoading }, $recommended]) =>
        isLoading ? [] : putFollowedFirst(titles, $recommended),
      ),
    ),
    isLoading: combineLatest([followed, recommended.isLoading]).pipe(
      map(([{ isLoading }, $isLoading]) => isLoading || $isLoading),
    ),
  };
}
