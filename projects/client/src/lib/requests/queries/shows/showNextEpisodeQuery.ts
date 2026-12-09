import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { mapToEpisodeEntry } from '$lib/requests/_internal/mapToEpisodeEntry.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { EpisodeEntrySchema } from '$lib/requests/models/EpisodeEntry.ts';
import { time } from '$lib/utils/timing/time.ts';

type ShowNextEpisodeParams = { slug: string } & ApiParams;

const showNextEpisodeRequest = ({ fetch, slug }: ShowNextEpisodeParams) =>
  api({ fetch }).shows.nextEpisode({
    params: {
      id: slug,
    },
    query: {
      extended: 'full',
    },
  });

/** The next scheduled episode of a show; a 204 resolves to null. */
export const showNextEpisodeQuery = defineQuery({
  key: 'showNextEpisode',
  invalidations: [],
  dependencies: (params) => [params.slug],
  request: showNextEpisodeRequest,
  mapper: (response) => mapToEpisodeEntry(response.body),
  schema: EpisodeEntrySchema,
  ttl: time.hours(3),
});
