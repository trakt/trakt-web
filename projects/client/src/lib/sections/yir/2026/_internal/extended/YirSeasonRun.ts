/** One season of one show, as watched within a single year. */
export type YirSeasonRun = Readonly<{
  showId: number;
  season: number;
  episodes: number;
  firstAt: Date;
  lastAt: Date;
  spanMs: number;
}>;
