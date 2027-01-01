import type { MediaType } from '$lib/requests/models/MediaType.ts';

export type LoreWatch = {
  type: MediaType;
  hasWatched: boolean;
  finishedSeasons: ReadonlySet<number>;
  lastSeason: number | null;
};
