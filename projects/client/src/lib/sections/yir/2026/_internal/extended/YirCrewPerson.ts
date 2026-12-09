import type { YirMostWatchedItem } from '$lib/requests/models/YirDetail.ts';

export type YirCrewPerson = Readonly<{
  name: string;
  avatar: { url: string } | null;
  hours: number;
  plays: number;
  mostWatched: Readonly<{
    shows: ReadonlyArray<YirMostWatchedItem>;
    movies: ReadonlyArray<YirMostWatchedItem>;
  }>;
}>;
