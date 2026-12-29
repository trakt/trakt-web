import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { LimitParams } from '$lib/requests/models/LimitParams.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';
import { getRecommendedSearchParams } from '../../_internal/getRecommendedSearchParams.ts';
import { mapToMovieEntry } from '../../_internal/mapToMovieEntry.ts';
import { mapToRecommendationSource } from '../../_internal/mapToRecommendationSource.ts';
import { mapToRecommendationPeopleReason } from '../../_internal/mapToRecommendationPeopleReason.ts';
import { MovieEntrySchema } from '../../models/MovieEntry.ts';
import { RecommendationSourceSchema } from '../../models/RecommendationSource.ts';
import { RecommendationPeopleReasonSchema } from '../../models/RecommendationPeopleReason.ts';
import { RecommendationsMovieResponseSchema } from '../../models/RecommendationsResponse.ts';

export const RecommendedMovieSchema = MovieEntrySchema.extend({
  sources: z.array(RecommendationSourceSchema),
  people: z.array(RecommendationPeopleReasonSchema),
});
export type RecommendedMovie = z.infer<typeof RecommendedMovieSchema>;

type RecommendedMoviesParams = LimitParams & ApiParams & FilterParams;

export const recommendedMoviesRequest = async ({
  fetch,
  limit,
  filter,
}: RecommendedMoviesParams) => {
  const searchParams = getRecommendedSearchParams({
    limit,
    filterParams: filter,
  });

  const response = await rawApiFetch({
    fetch,
    path: `/movies/recommendations?${searchParams}`,
  });

  return response.ok
    ? {
        body: RecommendationsMovieResponseSchema.parse(await response.json()),
        status: 200,
      }
    : { body: undefined, status: 200 };
};

export const recommendedMoviesQuery = defineQuery({
  key: 'recommendedMovies',
  invalidations: [
    InvalidateAction.Watchlisted('movie'),
    InvalidateAction.MarkAsWatched('movie'),
    InvalidateAction.HideRecommended('movie'),
    InvalidateAction.User.FollowPerson,
  ],
  dependencies: (params) => [
    params.limit,
    params.filter?.watch_window,
    ...getGlobalFilterDependencies(params.filter),
  ],
  request: recommendedMoviesRequest,
  mapper: (response) =>
    response.body?.map((item) => ({
      ...mapToMovieEntry(item.movie),
      sources: item.sources.map(mapToRecommendationSource),
      people: (item.people ?? []).map(mapToRecommendationPeopleReason),
    })) ?? [],
  schema: RecommendedMovieSchema.array(),
  ttl: time.hours(24),
});
