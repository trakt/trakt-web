import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { rethrowUnlessCancelled } from '$lib/features/query/rethrowUnlessCancelled.ts';
import { shareThreadQuery } from '$lib/requests/queries/shares/shareThreadQuery.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { firstValueFrom, map, type Observable } from 'rxjs';

const SHARE_THREAD_PAGE_SIZE = 20;

export function useShareThread(friendId$: Observable<number>) {
  const query = useInfiniteQuery(
    friendId$.pipe(
      map((friendId) =>
        shareThreadQuery({ friendId, limit: SHARE_THREAD_PAGE_SIZE }),
      ),
    ),
  );

  const fetchNextPage = async () => {
    const state = await firstValueFrom(query);
    await state
      .fetchNextPage({ cancelRefetch: false })
      .catch(rethrowUnlessCancelled);
  };

  const retry = async () => {
    const state = await firstValueFrom(query);
    await state.refetch();
  };

  return {
    items: query.pipe(
      map(({ data }) =>
        dedupe(
          (item) => item.key,
          data?.pages.flatMap((page) => page.entries) ?? [],
        ),
      ),
    ),
    isLoading: query.pipe(map(({ isPending }) => isPending)),
    isError: query.pipe(map(({ isLoadingError }) => isLoadingError)),
    retry,
    hasNextPage: query.pipe(map(({ hasNextPage }) => hasNextPage)),
    isFetchingNextPage: query.pipe(
      map(({ isFetchingNextPage }) => isFetchingNextPage),
    ),
    fetchNextPage,
  };
}
