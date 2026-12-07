import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { mapToRecommendedBy } from '$lib/requests/_internal/mapToRecommendedBy.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MediaTypeSchema } from '$lib/requests/models/MediaType.ts';
import { RecommendedByItemSchema } from '$lib/requests/models/RecommendedByItem.ts';
import { chunk } from '$lib/utils/array/chunk.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';
import { RecommendedByResponseSchema } from './recommendedByQuery.ts';

export type RecommendedByTarget = {
  type: z.infer<typeof MediaTypeSchema>;
  id: number;
};

type RecommendedByItemsParams = { items: RecommendedByTarget[] } & ApiParams;

const RecommendedByItemsResponseSchema = z.object({
  items: z.array(
    RecommendedByResponseSchema.extend({
      type: MediaTypeSchema,
      id: z.number(),
    }),
  ),
});

export type RecommendedByItemsResponseInput = z.input<
  typeof RecommendedByItemsResponseSchema
>;

const MAX_ITEMS_PER_REQUEST = 100;

const recommendedByItemsPageRequest = async ({
  fetch,
  items,
}: RecommendedByItemsParams) => {
  const response = await rawApiFetch({
    fetch,
    path: '/v3/shares/recommended',
    init: {
      method: 'POST',
      body: JSON.stringify({ items }),
      headers: { 'content-type': 'application/json' },
    },
  });

  if (!response.ok) {
    throw new Error(`Recommended by request failed (${response.status})`);
  }

  return RecommendedByItemsResponseSchema.parse(await response.json()).items;
};

const recommendedByItemsRequest = async ({
  fetch,
  items,
}: RecommendedByItemsParams) => {
  const pages = await Promise.all(
    chunk(items, MAX_ITEMS_PER_REQUEST).map((page) =>
      recommendedByItemsPageRequest({ fetch, items: page }),
    ),
  );

  return { body: { items: pages.flat() }, status: 200 };
};

export const recommendedByItemsQuery = defineQuery({
  key: 'recommendedByItems',
  invalidations: [InvalidateAction.Share.Click, InvalidateAction.Share.Mute],
  dependencies: (params: RecommendedByItemsParams) => [
    params.items.map((item) => `${item.type}:${item.id}`).join(','),
  ],
  request: recommendedByItemsRequest,
  mapper: (response) =>
    response.body.items.map((item) => ({
      type: item.type,
      id: item.id,
      ...mapToRecommendedBy(item),
    })),
  schema: z.array(RecommendedByItemSchema),
  ttl: time.minutes(5),
});
