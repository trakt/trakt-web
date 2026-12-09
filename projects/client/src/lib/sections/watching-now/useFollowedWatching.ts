import type { MediaSocialQueryTarget } from '$lib/requests/queries/media/mediaSocialQuery.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  shareReplay,
} from 'rxjs';
import { hasSameWatchingEntries } from './_internal/hasSameWatchingEntries.ts';
import { isWatchingTarget } from './_internal/isWatchingTarget.ts';
import { useFollowingWatching } from './useFollowingWatching.ts';

export function useFollowedWatching(
  target: Observable<MediaSocialQueryTarget>,
) {
  const entries = combineLatest([target, useFollowingWatching().entries]).pipe(
    map(([$target, $entries]) =>
      $entries.filter((entry) =>
        isWatchingTarget({ nowPlaying: entry.nowPlaying, target: $target }),
      ),
    ),
    distinctUntilChanged(hasSameWatchingEntries),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  return {
    followed: entries.pipe(
      map(($entries) => $entries.map((entry) => entry.user)),
    ),
    entries,
  };
}
