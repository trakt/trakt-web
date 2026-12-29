import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { LimitParams } from '$lib/requests/models/LimitParams.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';
import { getRecommendedSearchParams } from '../../_internal/getRecommendedSearchParams.ts';
import { mapToRecommendationSource } from '../../_internal/mapToRecommendationSource.ts';
import { mapToRecommendationPeopleReason } from '../../_internal/mapToRecommendationPeopleReason.ts';
import { mapToShowEntry } from '../../_internal/mapToShowEntry.ts';
import { RecommendationSourceSchema } from '../../models/RecommendationSource.ts';
import { RecommendationPeopleReasonSchema } from '../../models/RecommendationPeopleReason.ts';
import { RecommendationsShowResponseSchema } from '../../models/RecommendationsResponse.ts';
import { ShowEntrySchema } from '../../models/ShowEntry.ts';

export const RecommendedShowSchema = ShowEntrySchema.extend({
  sources: z.array(RecommendationSourceSchema),
  people: z.array(RecommendationPeopleReasonSchema),
});
export type RecommendedShow = z.infer<typeof RecommendedShowSchema>;

type RecommendedShowsParams = LimitParams & ApiParams & FilterParams;

export const recommendedShowsRequest = async ({
  fetch,
  limit,
  filter,
}: RecommendedShowsParams) => {
  const searchParams = getRecommendedSearchParams({
    limit,
    filterParams: filter,
  });

  const response = await rawApiFetch({
    fetch,
    path: `/shows/recommendations?${searchParams}`,
  });

  return response.ok
    ? {
        body: RecommendationsShowResponseSchema.parse(await response.json()),
        status: 200,
      }
    : { body: undefined, status: 200 };
};

export const recommendedShowsQuery = defineQuery({
  key: 'recommendedShows',
  invalidations: [
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.Watchlisted('show'),
    InvalidateAction.MarkAsWatched('episode'),
    InvalidateAction.HideRecommended('show'),
    InvalidateAction.User.FollowPerson,
  ],
  dependencies: (params) => [
    params.limit,
    params.filter?.watch_window,
    ...getGlobalFilterDependencies(params.filter),
  ],
  request: recommendedShowsRequest,
  mapper: (response) =>
    response.body?.map((item) => ({
      ...mapToShowEntry(item.show),
      sources: item.sources.map(mapToRecommendationSource),
      people: (item.people ?? []).map(mapToRecommendationPeopleReason),
    })) ?? [],
  schema: RecommendedShowSchema.array(),
  ttl: time.hours(24),
});
