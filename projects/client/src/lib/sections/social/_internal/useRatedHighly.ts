import { createBulkMediaIntl } from '$lib/features/intl-overlay/createBulkMediaIntl.ts';
import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import { rethrowUnlessCancelled } from '$lib/features/query/rethrowUnlessCancelled.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { userRatingsQuery } from '$lib/requests/queries/users/userRatingsQuery.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { combineLatest, map, tap } from 'rxjs';
import type { SendableTitle } from './SendableTitle.ts';
import { toRatedHighly } from './toRatedHighly.ts';

const RATINGS_LIMIT = 100;
const MAX_PAGES = 5;
const ENOUGH_TITLES = 12;

export function useRatedHighly() {
  const { operator, intlLoading$ } = createBulkMediaIntl<SendableTitle>();

  const lookup = useInfiniteQuery(
    userRatingsQuery({ slug: 'me', limit: RATINGS_LIMIT }),
  ).pipe(
    map((query) => {
      const titles = dedupe(
        ({ key }) => key,
        [...toRatedHighly(flattenQueryPages(query))],
      );
      const isShort =
        titles.length < ENOUGH_TITLES &&
        (query.data?.pages.length ?? 0) < MAX_PAGES;

      return {
        query,
        titles,
        needsMore: isShort && query.hasNextPage && !query.isFetchNextPageError,
      };
    }),
    tap(({ query, needsMore }) => {
      if (!needsMore || query.isFetching) return;
      query
        .fetchNextPage({ cancelRefetch: false })
        .catch(rethrowUnlessCancelled);
    }),
    multicast(),
  );

  return {
    titles: lookup.pipe(
      map(({ titles }) => titles),
      operator,
    ),
    isLoading: combineLatest([lookup, intlLoading$]).pipe(
      map(
        ([{ query, needsMore }, isTranslating]) =>
          query.isPending || needsMore || isTranslating,
      ),
    ),
  };
}
