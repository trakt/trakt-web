import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';

type StreakRange = Readonly<{
  start: Date;
  end: Date;
}>;

export function streakRange(
  streak: YirPersonaResult['streak'],
): StreakRange | null {
  const startedAt = streak.startedAt;
  if (!startedAt || streak.longest < 2) return null;

  const year = startedAt.getUTCFullYear();
  const month = startedAt.getUTCMonth();
  const day = startedAt.getUTCDate();

  return {
    start: new Date(year, month, day),
    end: new Date(year, month, day + streak.longest - 1),
  };
}
