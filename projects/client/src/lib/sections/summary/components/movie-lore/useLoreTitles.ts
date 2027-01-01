import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import { toLoreTitles } from './_internal/toLoreTitles.ts';
import { toLoreTitleState } from './_internal/toLoreTitleState.ts';
import type { toLoreShows } from './toLoreShows.ts';
import { useWatchedMovieIds } from './useWatchedMovieIds.ts';
import { useWatchedShowIds } from './useWatchedShowIds.ts';

type UseLoreTitlesProps = {
  lore$: Observable<MovieLore>;
  shows: ReturnType<typeof toLoreShows>;
};

export function useLoreTitles({ lore$, shows }: UseLoreTitlesProps) {
  return combineLatest([
    lore$,
    useWatchedMovieIds(),
    useWatchedShowIds(shows),
  ]).pipe(
    map(([{ watchFirst, earlier, previouslyShows }, movieIds, showIds]) => {
      const titleState = toLoreTitleState({
        watchFirst,
        watchedIds: movieIds ?? new Set(),
        watchedShowIds: showIds ?? new Set(),
      });

      return {
        titleState,
        titles: toLoreTitles({
          watchFirst,
          earlier,
          previouslyShows,
          state: titleState,
        }),
        isLoading: movieIds === null || showIds === null,
      };
    }),
  );
}
