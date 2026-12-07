import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { fetchPaginatedJson } from '$lib/requests/_internal/fetchPaginatedJson.ts';
import {
  mapToShareThreadItem,
  ShareThreadItemResponseSchema,
} from '$lib/requests/_internal/mapToShareThreadItem.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { ShareThreadItemSchema } from '$lib/requests/models/ShareThreadItem.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

type ShareThreadParams = { friendId: number } & PaginationParams & ApiParams;

const ShareThreadResponseSchema = z.object({
  friend: z.object({ share_code: z.string().nullable() }),
  items: z.array(ShareThreadItemResponseSchema),
});

export type ShareThreadResponseInput = z.input<
  typeof ShareThreadResponseSchema
>;

const NOT_FRIENDS_STATUS = 403;

const shareThreadRequest = ({
  fetch,
  friendId,
  page = 1,
  limit,
}: ShareThreadParams) =>
  fetchPaginatedJson({
    fetch,
    path: `/v3/shares/friends/${friendId}`,
    page,
    limit,
    schema: ShareThreadResponseSchema,
    unavailable: [NOT_FRIENDS_STATUS],
  });

export const shareThreadQuery = defineInfiniteQuery({
  key: 'shareThread',
  invalidations: [
    InvalidateAction.Share.Click,
    InvalidateAction.Share.Send,
    InvalidateAction.User.Follow,
  ],
  dependencies: (params: ShareThreadParams) => [params.friendId, params.limit],
  request: shareThreadRequest,
  mapper: (response, { page = 1 }) => ({
    entries:
      response.body?.items.map((item) => ({
        ...mapToShareThreadItem(item),
        shareCode: response.body?.friend.share_code ?? null,
      })) ?? [],
    page: extractPageMeta(response.headers, page),
  }),
  schema: PaginatableSchemaFactory(ShareThreadItemSchema),
  ttl: time.minutes(2),
});
