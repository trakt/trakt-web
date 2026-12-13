import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToEpisodeEntry } from '$lib/requests/_internal/mapToEpisodeEntry.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { EpisodeEntrySchema } from '$lib/requests/models/EpisodeEntry.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { time } from '$lib/utils/timing/time.ts';
import { buildParamString } from '$lib/utils/url/buildParamString.ts';
import { episodeResponseSchema } from '@trakt/api';
import { z } from 'zod';

const PersonShowEpisodeResponseSchema = z.object({
  episode: episodeResponseSchema,
});

type PersonShowEpisodesParams = {
  slug: string;
  showSlug: string;
} & PaginationParams &
  ApiParams;

// shortcut: raw fetch until @trakt/api ships `people.showEpisodes`, then move to Pattern 1.
const personShowEpisodesRequest = async ({
  fetch,
  slug,
  showSlug,
  page,
  limit,
}: PersonShowEpisodesParams) => {
  const response = await rawApiFetch({
    fetch,
    path: `/people/${slug}/shows/${showSlug}/episodes${buildParamString({
      extended: 'full',
      page,
      limit,
    })}`,
  });

  if (!response.ok) {
    throw new Error(`Person show episodes failed (${response.status})`);
  }

  return {
    body: PersonShowEpisodeResponseSchema.array().parse(await response.json()),
    headers: response.headers,
    status: 200 as const,
  };
};

export const personShowEpisodesQuery = defineInfiniteQuery({
  key: 'personShowEpisodes',
  invalidations: [],
  dependencies: (params: PersonShowEpisodesParams) => [
    params.slug,
    params.showSlug,
    params.page,
    params.limit,
  ],
  request: personShowEpisodesRequest,
  mapper: (response) => ({
    entries: response.body.map(({ episode }) => mapToEpisodeEntry(episode)),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(EpisodeEntrySchema),
  ttl: time.hours(12),
});
