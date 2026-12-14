import type { StreakWeek } from './computeStreakWeek.ts';

export type StreakRailCardProps = {
  count: number;
  best: number;
  startDate: Date | null;
  bestEndDate: Date | null;
  week: StreakWeek;
  now: Date;
  upNext: string | null;
  watchedToday: string | null;
  isLinkDisabled: boolean;
  href: string;
  variant?: 'rail' | 'strip' | 'bar';
  hasCaption?: boolean;
  isLive?: boolean;
};
