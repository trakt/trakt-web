import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type YirHotTake = Readonly<{
  entry: MediaEntry;
  /** The profile owner's rating, 1-10. */
  yours: number;
  /** Trakt's community rating, 0-10, one decimal. */
  trakt: number;
  /** yours minus trakt, one decimal. Positive = hotter than Trakt. */
  diff: number;
}>;
