import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import { useAllPagesInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { shareFriendsQuery } from '$lib/requests/queries/shares/shareFriendsQuery.ts';
import { firstValueFrom, map } from 'rxjs';

const SHARE_FRIENDS_PAGE_SIZE = 100;

export function useShareFriends() {
  const query = useAllPagesInfiniteQuery(
    shareFriendsQuery({ limit: SHARE_FRIENDS_PAGE_SIZE }),
  );

  const retry = async () => {
    const state = await firstValueFrom(query);
    await state.refetch();
  };

  return {
    friends: query.pipe(map(flattenQueryPages)),
    isLoading: query.pipe(map(({ isPending }) => isPending)),
    isError: query.pipe(map(({ isLoadingError }) => isLoadingError)),
    retry,
  };
}
