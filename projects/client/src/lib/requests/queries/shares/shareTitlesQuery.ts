import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { fetchPaginatedJson } from '$lib/requests/_internal/fetchPaginatedJson.ts';
import { mapToShareTitle } from '$lib/requests/_internal/mapToShareTitle.ts';
import { ShareTitleResponseSchema } from '$lib/requests/_internal/ShareTitleResponseSchema.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { ShareTitleSchema } from '$lib/requests/models/ShareTitle.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

type ShareTitlesParams = PaginationParams & ApiParams;

const ShareTitlesResponseSchema = z.array(ShareTitleResponseSchema);

export type ShareTitlesResponseInput = z.input<
  typeof ShareTitlesResponseSchema
>;

const shareTitlesRequest = ({ fetch, page = 1, limit }: ShareTitlesParams) =>
  fetchPaginatedJson({
    fetch,
    path: '/v3/shares/titles',
    page,
    limit,
    schema: ShareTitlesResponseSchema,
  });

export const shareTitlesQuery = defineInfiniteQuery({
  key: 'shareTitles',
  invalidations: [
    InvalidateAction.Share.Click,
    InvalidateAction.Share.Send,
    InvalidateAction.User.Follow,
  ],
  dependencies: (params: ShareTitlesParams) => [params.page, params.limit],
  request: shareTitlesRequest,
  mapper: (response, { page = 1 }) => ({
    entries: (response.body ?? []).map(mapToShareTitle),
    page: extractPageMeta(response.headers, page),
  }),
  schema: PaginatableSchemaFactory(ShareTitleSchema),
  ttl: time.minutes(2),
});
