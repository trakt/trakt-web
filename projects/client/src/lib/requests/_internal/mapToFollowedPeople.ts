import type { FollowedPeopleResponse } from '../models/RecommendationsResponse.ts';
import { mapToPersonSummary } from './mapToPersonSummary.ts';

export const mapToFollowedPeople = ({
  followed_people: followed,
}: {
  followed_people?: FollowedPeopleResponse;
}) =>
  followed?.length
    ? {
        followedPeople: followed.map(({ person }) =>
          mapToPersonSummary(person),
        ),
      }
    : {};
