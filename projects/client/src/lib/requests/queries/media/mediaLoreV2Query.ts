import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { loreV2Request } from '../../_internal/loreV2Request.ts';
import { mapToLoreV2 } from '../../_internal/mapToLoreV2.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import { LoreV2Schema } from '../../models/LoreV2.ts';
import type { MediaType } from '../../models/MediaType.ts';

type MediaLoreV2Params = {
  type: MediaType;
  slug: string;
  isVip: boolean;
} & ApiParams;

export const mediaLoreV2Query = defineQuery({
  key: 'mediaLore:v2',
  invalidations: [InvalidateAction.Vip.Updated],
  dependencies: (params) => [params.type, params.slug, params.isVip],
  request: ({ fetch, type, slug }: MediaLoreV2Params) =>
    loreV2Request({ fetch, type, slug }),
  mapper: (response) => mapToLoreV2(response.body),
  schema: LoreV2Schema.nullable(),
  ttl: time.hours(3),
  // One retry, so a failing endpoint hands over to the first version quickly.
  retry: 1,
});
