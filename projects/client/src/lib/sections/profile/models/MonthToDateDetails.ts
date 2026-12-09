export type MonthToDateDetails = {
  playCount: number;
  movieCount: number;
  showCount: number;
  episodeCount: number;
  minuteCount: number;
  ratingCount?: number;
  /** Plays per day of the month so far, the 1st first. */
  dailyPlays: ReadonlyArray<number>;
  coverUrl: HttpsUrl;
};
