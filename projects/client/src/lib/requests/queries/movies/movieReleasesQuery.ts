import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { mapToMovieReleases } from '../../_internal/mapToMovieReleases.ts';
import { MovieReleaseSchema } from '../../models/MovieRelease.ts';

type MovieReleasesParams = {
  slug: string;
  country: string;
} & ApiParams;

const movieReleasesRequest = ({ fetch, slug, country }: MovieReleasesParams) =>
  api({ fetch }).movies.releases({
    params: {
      id: slug,
      country,
    },
  });

export const movieReleasesQuery = defineQuery({
  key: 'movieReleases',
  invalidations: [],
  dependencies: (params) => [params.slug, params.country],
  request: movieReleasesRequest,
  mapper: (response) => mapToMovieReleases(response.body),
  schema: MovieReleaseSchema.array(),
  ttl: time.hours(12),
});
