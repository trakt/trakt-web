const DAY_MS = 86_400_000;

/** The day of the year in local time, counted from 1 on January 1. */
export function yirDayOfYear(date: Date): number {
  const startOfDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const startOfYear = new Date(date.getFullYear(), 0, 1);

  return (
    Math.round((startOfDay.getTime() - startOfYear.getTime()) / DAY_MS) + 1
  );
}
