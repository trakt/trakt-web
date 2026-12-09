import type { StreakWeek } from './computeStreakWeek.ts';
import type { StreakShelfDay } from './models/StreakShelfDay.ts';

export type StreakShelfProps = {
  count: number;
  best: number;
  week: StreakWeek;
  days: ReadonlyArray<StreakShelfDay>;
  milestone: number | null;
  isPunched: boolean;
  isLinkDisabled: boolean;
  href: string;
};
