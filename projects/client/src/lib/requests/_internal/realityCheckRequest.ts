import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import type { MediaType } from '../models/MediaType.ts';
import { RealityCheckResponseSchema } from '../models/RealityCheckResponse.ts';
import { fetchOptionalJson } from './fetchOptionalJson.ts';
import { toMediaInfoPath } from './toMediaInfoPath.ts';

const REALITY_CHECK_INFO_TYPE = 34;

type RealityCheckRequestParams = {
  type: MediaType;
  slug: string;
  locale: AvailableLocale;
} & ApiParams;

export function realityCheckRequest({
  fetch,
  type,
  slug,
  locale,
}: RealityCheckRequestParams) {
  return fetchOptionalJson({
    fetch,
    path: toMediaInfoPath({
      type,
      slug,
      infoType: REALITY_CHECK_INFO_TYPE,
      infoVersion: 1,
      locale,
    }),
    schema: RealityCheckResponseSchema,
  });
}
