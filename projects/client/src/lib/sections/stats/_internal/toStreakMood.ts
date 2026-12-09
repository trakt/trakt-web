import type { StreakWeek } from './computeStreakWeek.ts';
import type { StreakMood } from './models/StreakMood.ts';

type ToStreakMoodParams = {
  week: StreakWeek;
  count: number;
};

export function toStreakMood({ week, count }: ToStreakMoodParams): StreakMood {
  if (week.isPerfect) return 'perfect';
  if (week.isTodayDone) return 'kept';
  if (count > 0) return 'at-risk';
  return 'empty';
}
