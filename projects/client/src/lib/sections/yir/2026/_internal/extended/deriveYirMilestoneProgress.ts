import type { YirMilestoneProgress } from './YirMilestoneProgress.ts';
import { yirDayOfYear } from './yirDayOfYear.ts';
import { YIR_MILESTONE_STEPS } from './yirMilestoneSteps.ts';

type DeriveYirMilestoneProgressParams = {
  count: number;
  year: number;
  now: Date;
};

const DAYS_PER_WEEK = 7;

function paceTo({
  count,
  next,
  year,
  dayOfYear,
}: {
  count: number;
  next: number;
  year: number;
  dayOfYear: number;
}): YirMilestoneProgress['pace'] {
  const daysInYear = yirDayOfYear(new Date(year, 11, 31));
  const toGo = next - count;
  const reachDay = dayOfYear + Math.ceil(toGo / (count / dayOfYear));

  if (reachDay <= daysInYear) {
    return { kind: 'on-track', date: new Date(year, 0, reachDay) };
  }

  const daysLeft = daysInYear - dayOfYear;
  if (daysLeft <= 0) return null;

  const perDay = toGo / daysLeft;
  return perDay >= 1
    ? { kind: 'per-day', count: Math.ceil(perDay) }
    : { kind: 'per-week', count: Math.ceil(perDay * DAYS_PER_WEEK) };
}

/**
 * The year's play count against the milestones: the last one reached, the
 * next one, and what the current pace means for it.
 */
export function deriveYirMilestoneProgress({
  count,
  year,
  now,
}: DeriveYirMilestoneProgressParams): YirMilestoneProgress {
  const isYearOver = now.getFullYear() > year;
  const dayOfYear = isYearOver
    ? yirDayOfYear(new Date(year, 11, 31))
    : yirDayOfYear(now);
  const previous =
    YIR_MILESTONE_STEPS.findLast((step) => step <= count) ?? null;
  const next = YIR_MILESTONE_STEPS.find((step) => step > count) ?? null;
  const base = { count, dayOfYear, isYearOver, previous, next };

  if (next === null || isYearOver || count === 0) {
    return { ...base, pace: null };
  }

  return { ...base, pace: paceTo({ count, next, year, dayOfYear }) };
}
