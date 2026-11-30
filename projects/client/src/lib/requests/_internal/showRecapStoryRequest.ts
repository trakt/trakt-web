import type { ApiParams } from '$lib/requests/api.ts';
import { ShowRecapStoryResponseSchema } from '../models/ShowRecapStoryResponse.ts';
import { fetchOptionalJson } from './fetchOptionalJson.ts';

type ShowRecapStoryRequestParams = {
  slug: string;
  through: number;
} & ApiParams;

const UNAVAILABLE_STATUSES = [401, 403, 404];

export function showRecapStoryRequest({
  fetch,
  slug,
  through,
}: ShowRecapStoryRequestParams) {
  return fetchOptionalJson({
    fetch,
    path: `/v3/shows/${slug}/recap/story?through=${through}`,
    schema: ShowRecapStoryResponseSchema,
    unavailable: UNAVAILABLE_STATUSES,
  });
}
