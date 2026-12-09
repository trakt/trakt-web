import type { StreakRailNote } from './models/StreakRailNote.ts';

type ToStreakRailNoteParams = {
  count: number;
  best: number;
  startDate: Date | null;
  bestEndDate: Date | null;
  isTodayDone: boolean;
  isLive?: boolean;
};

const FIXED_MILESTONES = [30, 50, 100, 200, 365, 500, 1000] as const;
const MILESTONE_STEP = 1000;
const MILESTONE_WINDOW_DAYS = 10;
const CLOSE_TO_BEST_DAYS = 14;
const CLOSE_TO_BEST_RATIO = 0.2;

function toNextMilestone(count: number): number {
  return (
    FIXED_MILESTONES.find((milestone) => milestone > count) ??
    (Math.floor(count / MILESTONE_STEP) + 1) * MILESTONE_STEP
  );
}

export function toStreakRailNote({
  count,
  best,
  startDate,
  bestEndDate,
  isTodayDone,
  isLive = false,
}: ToStreakRailNoteParams): StreakRailNote {
  if (count === 0) return { type: 'idle', best };

  const isRecord = count >= best;

  if (!isTodayDone && isLive) return { type: 'live' };

  if (!isTodayDone) {
    return isRecord ? { type: 'record-at-risk' } : { type: 'at-risk' };
  }

  const milestone = toNextMilestone(count);
  if (milestone - count <= MILESTONE_WINDOW_DAYS) {
    return { type: 'milestone', days: milestone - count, milestone };
  }

  const gap = best - count;
  const isNearBest =
    gap > 0 && (gap <= CLOSE_TO_BEST_DAYS || gap <= best * CLOSE_TO_BEST_RATIO);
  if (isNearBest) {
    return { type: 'near-best', days: gap, best, bestEndDate };
  }

  if (isRecord) return { type: 'record', startDate };

  return { type: 'kept' };
}
