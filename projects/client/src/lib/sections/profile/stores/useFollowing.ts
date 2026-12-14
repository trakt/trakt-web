import { useQuery } from '$lib/features/query/useQuery.ts';
import { currentUserFollowRequestsQuery } from '$lib/features/auth/queries/currentUserFollowRequestsQuery.ts';
import { followingQuery } from '$lib/requests/queries/users/followingQuery.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { map } from 'rxjs';
import { followersQuery } from '$lib/requests/queries/users/followersQuery.ts';
import { friendsQuery } from '$lib/requests/queries/users/friendsQuery.ts';
import type { ProfileSocialListType } from '../models/ProfileSocialListType.ts';

function socialQuery(
  slug: string,
  type: 'following' | 'followers' | 'friends',
) {
  if (type === 'following') return followingQuery({ slug });
  if (type === 'friends') return friendsQuery({ slug });
  return followersQuery({ slug });
}

export function useFollowing(slug: string, type: ProfileSocialListType) {
  if (type === 'requests') {
    const query = useQuery(currentUserFollowRequestsQuery());

    return {
      profiles: query.pipe(
        map(($query) => $query.data?.map((request) => request.user) ?? []),
      ),
      isLoading: query.pipe(map(toLoadingState)),
    };
  }

  const query = useQuery(socialQuery(slug, type));

  return {
    profiles: query.pipe(map(($query) => $query.data ?? [])),
    isLoading: query.pipe(map(toLoadingState)),
  };
}
