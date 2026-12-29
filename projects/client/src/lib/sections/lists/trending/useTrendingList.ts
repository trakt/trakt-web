import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { createBulkMediaIntl } from '$lib/features/intl-overlay/createBulkMediaIntl.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import type { SearchParams } from '$lib/requests/models/SearchParams.ts';
import {
  movieTrendingQuery,
  type TrendingMovie,
} from '$lib/requests/queries/movies/movieTrendingQuery.ts';
import {
  showTrendingQuery,
  type TrendingShow,
} from '$lib/requests/queries/shows/showTrendingQuery.ts';
import { map } from 'rxjs';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import { mediaTrendingQuery } from '$lib/requests/queries/media/mediaTrendingQuery.ts';
import { usePaginatedListQuery } from '../stores/usePaginatedListQuery.ts';
import { withListOverlay } from '../stores/withListOverlay.ts';

export type TrendingEntry = TrendingMovie | TrendingShow;

type TrendingListStoreProps = PaginationParams &
  FilterParams &
  SearchParams & {
    type: DiscoverMode;
  };

function typeToQuery(params: TrendingListStoreProps) {
  switch (params.type) {
    case 'movie':
      return movieTrendingQuery(params) as InfiniteQuery<TrendingEntry>;
    case 'show':
      return showTrendingQuery(params) as InfiniteQuery<TrendingEntry>;
    case 'media':
      return mediaTrendingQuery(params) as InfiniteQuery<TrendingEntry>;
  }
}

const isPlaceholderEntry = ({ id, slug }: TrendingEntry) =>
  id === 0 || slug === null;

export function useTrendingList(props: TrendingListStoreProps) {
  const { list, ...rest } = usePaginatedListQuery(typeToQuery(props));

  return withListOverlay(
    {
      ...rest,
      list: list.pipe(
        map(($list) => $list.filter((entry) => !isPlaceholderEntry(entry))),
      ),
    },
    createBulkMediaIntl<TrendingEntry>(),
  );
}
