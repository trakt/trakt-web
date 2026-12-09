import type { ContentCounts } from '$lib/sections/navbar/models/ContentCounts.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import { useWatchListItemCount } from './useWatchListItemCount.ts';
import type { WatchListStoreProps } from './useWatchList.ts';
import { toWatchlistContentCounts } from './toWatchlistContentCounts.ts';

export function useWatchlistContentCounts(
  props: Omit<WatchListStoreProps, 'type'>,
): Observable<ContentCounts> {
  const { itemCount: media } = useWatchListItemCount({
    ...props,
    type: 'media',
  });
  const { itemCount: show } = useWatchListItemCount({ ...props, type: 'show' });
  const { itemCount: movie } = useWatchListItemCount({
    ...props,
    type: 'movie',
  });

  return combineLatest([media, show, movie]).pipe(
    map(([mediaCount, showCount, movieCount]) =>
      toWatchlistContentCounts({
        media: mediaCount,
        show: showCount,
        movie: movieCount,
      }),
    ),
  );
}
