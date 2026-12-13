import { time } from '$lib/utils/timing/time.ts';

const CLOCK_DRIFT_TOLERANCE = time.minutes(1);

export function isWatchedSince(watchedAt: Date, since: Date | Nil): boolean {
  if (!since) return false;

  return watchedAt.getTime() >= since.getTime() - CLOCK_DRIFT_TOLERANCE;
}
