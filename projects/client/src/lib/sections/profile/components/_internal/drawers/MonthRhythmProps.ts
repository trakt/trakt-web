export type MonthRhythmProps = {
  /** Plays per day of the month so far, the 1st first. */
  dailyPlays: ReadonlyArray<number>;
  daysInMonth: number;
  /** The first of the month, for the axis and each day's tooltip. */
  monthStart: Date;
  /** Read out in place of the bars. */
  label: string;
};
