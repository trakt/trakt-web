import type { RecommendedBy } from '$lib/requests/models/RecommendedBy.ts';
import type { SocialUserResponseSchema } from '$lib/requests/models/SocialUserResponse.ts';
import type { ProfileResponse } from '@trakt/api';
import type { z } from 'zod';
import { mapToUserProfile } from './mapToUserProfile.ts';

type RecommendedByResponse = {
  users: z.infer<typeof SocialUserResponseSchema>[];
  other_count: number;
};

export function mapToRecommendedBy(
  response: RecommendedByResponse,
): RecommendedBy {
  return {
    users: response.users.map((user) =>
      mapToUserProfile(user as ProfileResponse),
    ),
    otherCount: response.other_count,
  };
}
