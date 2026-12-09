export type StreakDay = {
  readonly date: Date;
  readonly count: number;
  readonly movies: number;
  readonly episodes: number;
  readonly isToday: boolean;
  readonly isFuture: boolean;
};
