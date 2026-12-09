import { useAllPagesInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { activityHistoryQuery } from '$lib/requests/queries/users/activityHistoryQuery.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { distinctUntilChanged, filter, map, type Observable } from 'rxjs';
import { deriveYirEra } from './deriveYirEra.ts';
import type { YirEra } from './YirEra.ts';

type UseYirEraProps = {
  slug: string;
  year: number;
};

// The API's page maximum.
const PAGE_LIMIT = 250;

/**
 * The year's era from every play, not just the most played titles. Emits only
 * once the last page has landed, since a partial history gives a wrong era.
 */
export function useYirEra({ slug, year }: UseYirEraProps): {
  era: Observable<YirEra | null>;
} {
  const query = useAllPagesInfiniteQuery(
    activityHistoryQuery({
      slug,
      startDate: new Date(year, 0, 1),
      endDate: new Date(year + 1, 0, 1),
      limit: PAGE_LIMIT,
    }),
  );

  return {
    era: query.pipe(
      filter(
        ({ isError, hasNextPage, isFetching, isPending }) =>
          isError || (!isPending && !hasNextPage && !isFetching),
      ),
      map(({ isError, data }) =>
        isError
          ? null
          : deriveYirEra({
              history: data?.pages.flatMap(({ entries }) => entries) ?? [],
            }),
      ),
      distinctUntilChanged(),
      multicast(),
    ),
  };
}
