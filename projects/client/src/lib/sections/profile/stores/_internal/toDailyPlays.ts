type ToDailyPlaysParams = {
  dates: ReadonlyArray<Date>;
  elapsedDays: number;
};

/**
 * Plays per UTC day of the month so far, the 1st first, so the drawer can draw
 * the month's rhythm.
 */
export function toDailyPlays({
  dates,
  elapsedDays,
}: ToDailyPlaysParams): ReadonlyArray<number> {
  const dayIndexes = dates.map((date) => date.getUTCDate() - 1);

  return Array.from(
    { length: elapsedDays },
    (_, day) => dayIndexes.filter((index) => index === day).length,
  );
}
