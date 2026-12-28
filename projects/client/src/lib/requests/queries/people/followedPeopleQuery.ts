import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { FollowedPersonResponse } from '@trakt/api';
import { z } from 'zod';
import { mapToPersonSummary } from '../../_internal/mapToPersonSummary.ts';
import {
  type FollowedPerson,
  FollowedPersonSchema,
} from '../../models/FollowedPerson.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';

const followedPeopleRequest = ({ fetch }: ApiParams) =>
  api({ fetch }).users.followedPeople.all();

function mapToFollowedPerson(response: FollowedPersonResponse): FollowedPerson {
  const person = mapToPersonSummary(response.person);

  return {
    key: person.key,
    person,
    followedAt: new Date(response.followed_at),
  };
}

export const followedPeopleQuery = defineQuery({
  key: 'followedPeople',
  invalidations: [InvalidateAction.User.FollowPerson],
  dependencies: [],
  request: followedPeopleRequest,
  mapper: (response) => response.body.map(mapToFollowedPerson),
  schema: z.array(FollowedPersonSchema),
  ttl: time.hours(1),
});
