import { useQuery } from '$lib/features/query/useQuery.ts';
import { friendsQuery } from '$lib/requests/queries/users/friendsQuery.ts';
import { map } from 'rxjs';
import { toQueryStatus } from './_internal/toQueryStatus.ts';

export function useFriends() {
  const query = useQuery(friendsQuery({ slug: 'me' }));

  return {
    friends: query.pipe(
      map(({ data }) => (data ?? []).filter(({ isDeleted }) => !isDeleted)),
    ),
    state: query.pipe(
      map((result) => ({
        status: toQueryStatus(result),
        retry: () => result.refetch(),
      })),
    ),
  };
}
