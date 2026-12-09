import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

type YirEraTitle = Readonly<{ entry: MediaEntry; plays: number }>;

export type YirEra = Readonly<{
  medianYear: number;
  /** Plays per release year, contiguous from the oldest to the newest. */
  years: ReadonlyArray<{
    year: number;
    count: number;
    /** Titles released that year, most played first. */
    titles: ReadonlyArray<YirEraTitle>;
  }>;
  oldest: MediaEntry;
  /** Share of plays from the median year or earlier, 0-1. */
  shareAtOrBefore: number;
}>;
