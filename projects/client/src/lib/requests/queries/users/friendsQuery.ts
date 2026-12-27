import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';
import { mapToUserProfile } from '../../_internal/mapToUserProfile.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import { UserProfileSchema } from '../../models/UserProfile.ts';

type FriendsParams = { slug: string } & ApiParams;

const friendsRequest = ({ fetch, slug }: FriendsParams) =>
  api({ fetch }).users.friends({
    params: {
      id: slug,
    },
    query: {
      extended: 'full,vip',
    },
  });

export const friendsQuery = defineQuery({
  key: 'friends',
  invalidations: [InvalidateAction.User.Follow, InvalidateAction.User.Block],
  dependencies: (params: FriendsParams) => [params.slug],
  request: friendsRequest,
  mapper: (response) => {
    const profiles = response.body.map((friend) =>
      mapToUserProfile(friend.user),
    );

    return [
      ...new Map(profiles.map((profile) => [profile.id, profile])).values(),
    ];
  },
  schema: z.array(UserProfileSchema),
  ttl: time.hours(3),
});
