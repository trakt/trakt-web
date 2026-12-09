import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToMediaListSummary } from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { time } from '$lib/utils/timing/time.ts';

type ProminentListsParams = {
  sort: 'trending' | 'popular';
  type: 'official' | 'personal';
} & PaginationParams &
  ApiParams;

const prominentListsRequest = ({
  fetch,
  sort,
  type,
  limit,
  page,
}: ProminentListsParams) => {
  // The @trakt/api contract lacks `images` for these list endpoints, but the API returns list posters with it.
  const extended = 'full,images' as 'full';
  const query = { extended, limit, page } as const;
  const params = { type };
  const lists = api({ fetch }).lists;

  return sort === 'trending'
    ? lists.trendingByType({ params, query })
    : lists.popularByType({ params, query });
};

export const prominentListsQuery = defineInfiniteQuery({
  key: 'prominentLists',
  invalidations: [InvalidateAction.List.Like],
  dependencies: (params) => [
    params.sort,
    params.type,
    params.limit,
    params.page,
  ],
  request: prominentListsRequest,
  mapper: (response) => ({
    entries: response.body.map(({ like_count, list }) =>
      mapToMediaListSummary({ ...list, likes: like_count }),
    ),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(MediaListSummarySchema),
  ttl: time.minutes(30),
});
