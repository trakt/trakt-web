import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { createBulkMediaIntl } from '$lib/features/intl-overlay/createBulkMediaIntl.ts';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import type { ComingSoonEntry } from '$lib/requests/models/ComingSoonEntry.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { mediaAnticipatedRecommendedQuery } from '$lib/requests/queries/media/mediaAnticipatedRecommendedQuery.ts';
import { anticipatedRecommendedMoviesQuery } from '$lib/requests/queries/recommendations/anticipatedRecommendedMoviesQuery.ts';
import { anticipatedRecommendedShowsQuery } from '$lib/requests/queries/recommendations/anticipatedRecommendedShowsQuery.ts';
import { usePaginatedListQuery } from '../stores/usePaginatedListQuery.ts';
import { withListOverlay } from '../stores/withListOverlay.ts';

type AnticipatedRecommendedListStoreProps = {
  type: DiscoverMode;
} & PaginationParams &
  FilterParams;

function typeToQuery({
  type,
  ...params
}: AnticipatedRecommendedListStoreProps) {
  switch (type) {
    case 'movie':
      return anticipatedRecommendedMoviesQuery(
        params,
      ) as InfiniteQuery<ComingSoonEntry>;
    case 'show':
      return anticipatedRecommendedShowsQuery(
        params,
      ) as InfiniteQuery<ComingSoonEntry>;
    case 'media':
      return mediaAnticipatedRecommendedQuery(
        params,
      ) as InfiniteQuery<ComingSoonEntry>;
  }
}

export function useAnticipatedRecommendedList(
  props: AnticipatedRecommendedListStoreProps,
) {
  return withListOverlay(
    usePaginatedListQuery(typeToQuery(props)),
    createBulkMediaIntl<ComingSoonEntry>(),
  );
}
