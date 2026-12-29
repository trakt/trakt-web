export type WeekData = {
  readonly movieDates: readonly Date[];
  readonly showDates: readonly Date[];
  readonly totalMinutes: number;
  readonly movieMinutes: number;
  readonly showMinutes: number;
  readonly dailyMinutes: ReadonlyArray<number>;
};
