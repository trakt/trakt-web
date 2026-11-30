import type { ApiParams } from '$lib/requests/api.ts';
import { SeasonRecapResponseSchema } from '../models/SeasonRecapResponse.ts';
import { fetchOptionalJson } from './fetchOptionalJson.ts';

type SeasonRecapRequestParams = {
  slug: string;
  season: number;
} & ApiParams;

export function seasonRecapRequest({
  fetch,
  slug,
  season,
}: SeasonRecapRequestParams) {
  return fetchOptionalJson({
    fetch,
    path: `/v3/shows/${slug}/seasons/${season}/recap`,
    schema: SeasonRecapResponseSchema,
  });
}
