import type { ApiParams } from '$lib/requests/api.ts';
import { LoreV2ResponseSchema } from '../models/LoreV2Response.ts';
import type { MediaType } from '../models/MediaType.ts';
import { fetchOptionalJson } from './fetchOptionalJson.ts';

type LoreV2RequestParams = {
  type: MediaType;
  slug: string;
} & ApiParams;

export async function loreV2Request({
  fetch,
  type,
  slug,
}: LoreV2RequestParams) {
  const response = await fetchOptionalJson({
    fetch,
    path: `/v3/${type === 'movie' ? 'movies' : 'shows'}/${slug}/lore/v2`,
    schema: LoreV2ResponseSchema,
  });

  // Rejecting here keeps the app wide fetch error banner quiet: the viewer
  // still gets the first version of the lore.
  if (response.status !== 200 && response.status !== 204) {
    throw new Error(`Lore request failed (${response.status})`);
  }

  return response;
}
