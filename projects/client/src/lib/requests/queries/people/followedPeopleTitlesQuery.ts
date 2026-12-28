import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { FollowedPersonTitleResponse } from '@trakt/api';
import { z } from 'zod';
import { mapToMovieEntry } from '../../_internal/mapToMovieEntry.ts';
import { mapToPersonSummary } from '../../_internal/mapToPersonSummary.ts';
import { mapToShowEntry } from '../../_internal/mapToShowEntry.ts';
import {
  type FollowedPersonTitle,
  FollowedPersonTitleSchema,
} from '../../models/FollowedPersonTitle.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';

type FollowedPeopleTitlesParams = { limit: number } & ApiParams;

const followedPeopleTitlesRequest = ({
  fetch,
  limit,
}: FollowedPeopleTitlesParams) =>
  api({ fetch }).users.followedPeople.titles({ query: { page: 1, limit } });

function mapToFollowedPersonTitle(
  response: FollowedPersonTitleResponse,
): FollowedPersonTitle {
  const media = response.movie
    ? mapToMovieEntry(response.movie)
    : mapToShowEntry(assertDefined(response.show));

  return {
    key: media.key,
    media,
    people: response.people.map(({ person }) => mapToPersonSummary(person)),
  };
}

export const followedPeopleTitlesQuery = defineQuery({
  key: 'followedPeopleTitles',
  invalidations: [InvalidateAction.User.FollowPerson],
  dependencies: (params) => [params.limit],
  request: followedPeopleTitlesRequest,
  mapper: (response) => response.body.map(mapToFollowedPersonTitle),
  schema: z.array(FollowedPersonTitleSchema),
  ttl: time.hours(1),
});
