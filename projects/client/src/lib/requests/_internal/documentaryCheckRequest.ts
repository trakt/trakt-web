import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { DocumentaryCheckResponseSchema } from '../models/DocumentaryCheckResponse.ts';
import type { MediaType } from '../models/MediaType.ts';
import { fetchOptionalJson } from './fetchOptionalJson.ts';
import { toMediaInfoPath } from './toMediaInfoPath.ts';

const DOCUMENTARY_CHECK_INFO_TYPE = 66;

type DocumentaryCheckRequestParams = {
  type: MediaType;
  slug: string;
  locale: AvailableLocale;
} & ApiParams;

export function documentaryCheckRequest({
  fetch,
  type,
  slug,
  locale,
}: DocumentaryCheckRequestParams) {
  return fetchOptionalJson({
    fetch,
    path: toMediaInfoPath({
      type,
      slug,
      infoType: DOCUMENTARY_CHECK_INFO_TYPE,
      infoVersion: 1,
      locale,
    }),
    schema: DocumentaryCheckResponseSchema,
  });
}
