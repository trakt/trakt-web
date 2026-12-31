import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

const PICK_COUNT = 3;

type WatchlistEntry = MovieEntry | ShowEntry;

type PickTonightProps = {
  waiting: ReadonlyArray<WatchlistEntry>;
  shown: ReadonlyArray<WatchlistEntry>;
};

export function pickTonight({
  waiting,
  shown,
}: PickTonightProps): ReadonlyArray<WatchlistEntry> {
  const shownKeys = new Set(shown.map(({ key }) => key));

  return waiting
    .filter(({ key, poster }) => !shownKeys.has(key) && poster.url.thumb)
    .slice(0, PICK_COUNT);
}
