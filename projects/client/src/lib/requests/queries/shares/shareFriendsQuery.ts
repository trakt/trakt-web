import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToUserProfile } from '$lib/requests/_internal/mapToUserProfile.ts';
import { fetchPaginatedJson } from '$lib/requests/_internal/fetchPaginatedJson.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { ShareFriendSchema } from '$lib/requests/models/ShareFriend.ts';
import { SocialUserResponseSchema } from '$lib/requests/models/SocialUserResponse.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ProfileResponse } from '@trakt/api';
import { z } from 'zod';

type ShareFriendsParams = PaginationParams & ApiParams;

const ShareFriendsResponseSchema = z.array(
  z.object({
    user: SocialUserResponseSchema,
    last_shared_at: z.string().nullable(),
    unread_count: z.number(),
  }),
);

export type ShareFriendsResponseInput = z.input<
  typeof ShareFriendsResponseSchema
>;

type ShareFriendsResponse = z.infer<typeof ShareFriendsResponseSchema>;

function mapToShareFriend({
  user,
  last_shared_at,
  unread_count,
}: ShareFriendsResponse[number]) {
  return {
    user: mapToUserProfile(user as ProfileResponse),
    lastSharedAt: last_shared_at ? new Date(last_shared_at) : null,
    unreadCount: unread_count,
  };
}

const shareFriendsRequest = ({ fetch, page = 1, limit }: ShareFriendsParams) =>
  fetchPaginatedJson({
    fetch,
    path: '/v3/shares/friends',
    page,
    limit,
    schema: ShareFriendsResponseSchema,
  });

export const shareFriendsQuery = defineInfiniteQuery({
  key: 'shareFriends',
  invalidations: [
    InvalidateAction.Share.Click,
    InvalidateAction.Share.Send,
    InvalidateAction.User.Follow,
  ],
  dependencies: (params: ShareFriendsParams) => [params.limit],
  request: shareFriendsRequest,
  mapper: (response, { page = 1 }) => ({
    entries: (response.body ?? []).map(mapToShareFriend),
    page: extractPageMeta(response.headers, page),
  }),
  schema: PaginatableSchemaFactory(ShareFriendSchema),
  ttl: time.minutes(2),
});
