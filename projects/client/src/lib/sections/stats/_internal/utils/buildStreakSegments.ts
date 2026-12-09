import type { StreakSegment } from './StreakSegment.ts';

function areConsecutiveDays(dateA: Date, dateB: Date): boolean {
  const nextDay = new Date(
    dateA.getFullYear(),
    dateA.getMonth(),
    dateA.getDate() + 1,
  );
  return nextDay.getTime() === dateB.getTime();
}

export function buildStreakSegments(
  sortedDays: ReadonlyArray<Date>,
): ReadonlyArray<StreakSegment> {
  if (sortedDays.length === 0) return [];

  const [first, ...rest] = sortedDays;

  if (!first) return [];

  return rest.reduce<ReadonlyArray<StreakSegment>>(
    (segments, day, index) => {
      const previousDay = sortedDays[index];
      const lastSegment = segments.at(-1);

      if (
        !previousDay ||
        !lastSegment ||
        !areConsecutiveDays(previousDay, day)
      ) {
        return [...segments, { end: day, length: 1 }];
      }

      return [
        ...segments.slice(0, -1),
        { end: day, length: lastSegment.length + 1 },
      ];
    },
    [{ end: first, length: 1 }],
  );
}
