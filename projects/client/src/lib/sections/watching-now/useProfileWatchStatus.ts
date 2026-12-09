import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import type { NowPlayingItem } from '$lib/requests/models/NowPlayingItem.ts';
import { activityHistoryQuery } from '$lib/requests/queries/users/activityHistoryQuery.ts';
import {
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  type Observable,
  pairwise,
  startWith,
} from 'rxjs';
import { toProfileWatchState } from './_internal/toProfileWatchState.ts';
import { toWatchedItem } from './_internal/toWatchedItem.ts';
import { useWatchingClock } from './_internal/useWatchingClock.ts';
import type { ProfileWatchState } from './models/ProfileWatchState.ts';
import { useUserWatching } from './useUserWatching.ts';

type Pair = [NowPlayingItem | null, NowPlayingItem | null];

const isStop = (pair: Pair): pair is [NowPlayingItem, null] =>
  pair[0] != null && pair[1] == null;

const isSameState = (a: ProfileWatchState, b: ProfileWatchState) => {
  if (a.kind === 'live' && b.kind === 'live') {
    return a.nowPlaying === b.nowPlaying;
  }

  if (a.kind === 'recent' && b.kind === 'recent') {
    return a.item.href === b.item.href && a.at.getTime() === b.at.getTime();
  }

  return a.kind === b.kind;
};

/**
 * What a profile's owner is watching, read from the Watching now panel's own
 * poll: live while they play, then what they last watched for an hour after
 * it ended. A stop seen while the page is open counts from that moment; on a
 * fresh visit the latest history entry stands in for it.
 */
export function useProfileWatchStatus(slug: Observable<string>) {
  const { nowPlaying } = useUserWatching(slug);

  const lastPlayed = useInfiniteQuery(
    slug.pipe(map(($slug) => activityHistoryQuery({ slug: $slug, limit: 1 }))),
  ).pipe(
    map(($query) => $query.data?.pages.at(0)?.entries.at(0) ?? null),
    distinctUntilChanged(),
    map((entry) =>
      entry ? { item: toWatchedItem(entry), at: entry.watchedAt } : null,
    ),
  );

  const lastStop = nowPlaying.pipe(
    startWith(null),
    pairwise(),
    filter(isStop),
    map(([played]) => ({
      item: toWatchedItem(played),
      at: new Date(Math.min(Date.now(), played.expiresAt.getTime())),
    })),
    startWith(null),
  );

  return {
    status: combineLatest([
      nowPlaying,
      lastStop,
      lastPlayed,
      useWatchingClock(),
    ]).pipe(
      map(([$nowPlaying, $lastStop, $lastPlayed, now]) =>
        toProfileWatchState({
          nowPlaying: $nowPlaying,
          recent: [$lastStop, $lastPlayed].filter((end) => end != null),
          now,
        }),
      ),
      startWith<ProfileWatchState>({ kind: 'none' }),
      distinctUntilChanged(isSameState),
    ),
  };
}
