/** Where the year's play count stands against the milestones. */
export type YirMilestoneProgress = Readonly<{
  count: number;
  /** The day the count stands at: today, or the last day of a past year. */
  dayOfYear: number;
  isYearOver: boolean;
  /** The last milestone reached; null below the first. */
  previous: number | null;
  /** The next milestone; null past the last. */
  next: number | null;
  /**
   * The date the current pace reaches the next milestone when that falls in
   * the year, otherwise the plays a day or a week it takes to get there by
   * December 31. Null once the year is over or no milestone is left.
   */
  pace:
    | Readonly<{ kind: 'on-track'; date: Date }>
    | Readonly<{ kind: 'per-day' | 'per-week'; count: number }>
    | null;
}>;
