import { rethrowUnlessCancelled } from '$lib/features/query/rethrowUnlessCancelled.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { shareTitlesQuery } from '$lib/requests/queries/shares/shareTitlesQuery.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { firstValueFrom, map } from 'rxjs';

const SHARE_TITLES_PAGE_SIZE = 20;

export function useShareTitles() {
  const query = useInfiniteQuery(
    shareTitlesQuery({ limit: SHARE_TITLES_PAGE_SIZE }),
  );

  const fetchNextPage = async () => {
    const state = await firstValueFrom(query);
    await state
      .fetchNextPage({ cancelRefetch: false })
      .catch(rethrowUnlessCancelled);
  };

  return {
    titles: query.pipe(
      map(({ data }) =>
        dedupe(
          (title) => title.key,
          data?.pages.flatMap((page) => page.entries) ?? [],
        ),
      ),
    ),
    isLoading: query.pipe(map(({ isPending }) => isPending)),
    hasNextPage: query.pipe(map(({ hasNextPage }) => hasNextPage)),
    isFetchingNextPage: query.pipe(
      map(({ isFetchingNextPage }) => isFetchingNextPage),
    ),
    fetchNextPage,
  };
}
