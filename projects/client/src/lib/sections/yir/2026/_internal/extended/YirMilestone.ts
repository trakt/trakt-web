/**
 * One counted play of the year. `id` is the movie's trakt id, or for an
 * episode the trakt id of its show.
 */
export type YirMilestone = Readonly<{
  ordinal: number;
  kind: 'movie' | 'episode';
  id: number;
  season?: number;
  watchedAt: Date;
  dayOfYear: number;
}>;
