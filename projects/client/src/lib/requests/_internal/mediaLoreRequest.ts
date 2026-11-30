import type { ApiParams } from '$lib/requests/api.ts';
import type { MediaType } from '../models/MediaType.ts';
import { MovieLoreResponseSchema } from '../models/MovieLoreResponse.ts';
import { fetchOptionalJson } from './fetchOptionalJson.ts';

type MediaLoreRequestParams = {
  type: MediaType;
  slug: string;
} & ApiParams;

export function mediaLoreRequest({
  fetch,
  type,
  slug,
}: MediaLoreRequestParams) {
  return fetchOptionalJson({
    fetch,
    path: `/v3/${type === 'movie' ? 'movies' : 'shows'}/${slug}/lore`,
    schema: MovieLoreResponseSchema,
  });
}
