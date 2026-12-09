import { time } from '$lib/utils/timing/time.ts';

export type StreakEndsIn = {
  unit: 'hour' | 'minute';
  value: number;
};

const MINUTES_IN_HOUR = 60;

export function toStreakEndsIn(now: Date): StreakEndsIn {
  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  );
  const minutes = Math.max(
    1,
    Math.floor((midnight.getTime() - now.getTime()) / time.minutes(1)),
  );

  if (minutes < MINUTES_IN_HOUR) return { unit: 'minute', value: minutes };

  return { unit: 'hour', value: Math.floor(minutes / MINUTES_IN_HOUR) };
}
