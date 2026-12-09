import type { StreakWeek } from './computeStreakWeek.ts';

export type StreakCardProps = {
  count: number;
  week: StreakWeek;
  milestone: number | null;
  isPunched: boolean;
  isLinkDisabled: boolean;
  href: string;
};
