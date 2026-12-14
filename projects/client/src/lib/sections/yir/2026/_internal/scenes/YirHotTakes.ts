import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type YirHotTakes = Readonly<{
  hot: ReadonlyArray<
    Readonly<{
      entry: MediaEntry;
      yours: number;
      trakt: number;
      diff: number;
    }>
  >;
  averageDiff: number;
}>;
