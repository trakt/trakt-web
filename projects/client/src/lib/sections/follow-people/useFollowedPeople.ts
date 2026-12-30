import { useQuery } from '$lib/features/query/useQuery.ts';
import { followedPeopleQuery } from '$lib/requests/queries/people/followedPeopleQuery.ts';
import { combineLatest, distinctUntilChanged, filter, map, take } from 'rxjs';
import { sortByNextTitle } from './_internal/sortByNextTitle.ts';
import { toNextTitleByPerson } from './_internal/toNextTitleByPerson.ts';
import { useLocalizedFollowedTitles } from './_internal/useLocalizedFollowedTitles.ts';

export function useFollowedPeople() {
  const followedQuery = useQuery(followedPeopleQuery());
  const followed = combineLatest([followedQuery, useLocalizedFollowedTitles()]);

  return {
    people: followed.pipe(
      map(([$query, { titles }]) =>
        sortByNextTitle($query.data ?? [], toNextTitleByPerson(titles)),
      ),
    ),
    isLoading: followed.pipe(
      map(([$query, { isLoading }]) => $query.isPending || isLoading),
    ),
    isFollowingNobody: followed.pipe(
      filter(([$query, { isLoading }]) => Boolean($query.data) && !isLoading),
      map(([$query]) => $query.data?.length === 0),
      distinctUntilChanged(),
    ),
    isFailed: followedQuery.pipe(
      map(($query) => $query.isError && !$query.data),
    ),
    retry: () =>
      followedQuery.pipe(take(1)).subscribe(($query) => $query.refetch()),
  };
}
