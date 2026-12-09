export type YirYearComparison = Readonly<{
  /** Hours this year minus last year, rounded; null without a baseline. */
  hours: number | null;
  plays: number | null;
}>;
