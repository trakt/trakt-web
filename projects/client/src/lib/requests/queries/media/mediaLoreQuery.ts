import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { mapToMovieLore } from '../../_internal/mapToMovieLore.ts';
import { mediaLoreRequest } from '../../_internal/mediaLoreRequest.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import type { MediaType } from '../../models/MediaType.ts';
import { MovieLoreSchema } from '../../models/MovieLore.ts';

type MediaLoreParams = {
  type: MediaType;
  slug: string;
  isVip: boolean;
} & ApiParams;

export const mediaLoreQuery = defineQuery({
  key: 'mediaLore:v1',
  invalidations: [InvalidateAction.Vip.Updated],
  dependencies: (params) => [params.type, params.slug, params.isVip],
  request: ({ fetch, type, slug }: MediaLoreParams) =>
    mediaLoreRequest({ fetch, type, slug }),
  mapper: (response) => mapToMovieLore(response.body),
  schema: MovieLoreSchema.nullable(),
  ttl: time.hours(3),
});
