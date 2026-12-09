import type { NowPlayingItem } from '$lib/requests/models/NowPlayingItem.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ProfileWatchState } from '../models/ProfileWatchState.ts';
import type { WatchedItem } from '../models/WatchedItem.ts';
import { toWatchedItem } from './toWatchedItem.ts';

const RECENT_WINDOW = time.minutes(60);

type ToProfileWatchStateParams = {
  nowPlaying: NowPlayingItem | null;
  /** Plays known to have ended: a stop seen on the page, the last history entry. */
  recent: ReadonlyArray<{ item: WatchedItem; at: Date }>;
  now: number;
};

/**
 * Live while something plays; for an hour after the latest known end, what
 * they last watched; otherwise nothing.
 */
export function toProfileWatchState({
  nowPlaying,
  recent,
  now,
}: ToProfileWatchStateParams): ProfileWatchState {
  if (nowPlaying) {
    return { kind: 'live', nowPlaying, item: toWatchedItem(nowPlaying) };
  }

  const latest = recent
    .filter(({ at }) => now - at.getTime() < RECENT_WINDOW)
    .toSorted((a, b) => b.at.getTime() - a.at.getTime())
    .at(0);

  if (!latest) return { kind: 'none' };

  return { kind: 'recent', item: latest.item, at: latest.at };
}
