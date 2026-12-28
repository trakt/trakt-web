import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { mapToPersonSummary } from '../../_internal/mapToPersonSummary.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import {
  type RecommendedPeople,
  RecommendedPeopleSchema,
  type RecommendedPerson,
} from '../../models/RecommendedPeople.ts';

const recommendedPeopleRequest = ({ fetch }: ApiParams) =>
  api({ fetch }).recommendations.people.recommend();

export const recommendedPeopleQuery = defineQuery({
  key: 'recommendedPeople',
  invalidations: [
    InvalidateAction.User.FollowPerson,
    InvalidateAction.User.HidePerson,
  ],
  dependencies: [],
  request: recommendedPeopleRequest,
  mapper: (response): RecommendedPeople => ({
    source: response.body.source as RecommendedPeople['source'],
    people: response.body.people.map((entry) => {
      const person = mapToPersonSummary(entry.person);

      return {
        key: person.key,
        person,
        role: entry.role as RecommendedPerson['role'],
        watchedCount: entry.watched_count,
      };
    }),
  }),
  schema: RecommendedPeopleSchema,
  ttl: time.hours(1),
});
