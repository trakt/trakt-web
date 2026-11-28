import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { MediaType } from '../models/MediaType.ts';
import { MovieLoreResponseSchema } from '../models/MovieLoreResponse.ts';

type MediaLoreRequestParams = {
  type: MediaType;
  slug: string;
} & ApiParams;

export async function mediaLoreRequest({
  fetch,
  type,
  slug,
}: MediaLoreRequestParams) {
  const response = await rawApiFetch({
    fetch,
    path: `/v3/${type === 'movie' ? 'movies' : 'shows'}/${slug}/lore`,
  });

  if (response.status === 404) {
    return { body: undefined, status: 204 };
  }

  if (!response.ok) {
    return { body: undefined, status: response.status };
  }

  return {
    body: MovieLoreResponseSchema.parse(await response.json()),
    status: 200,
  };
}
