import type { StreakDay } from './models/StreakDay.ts';

export type StreakDayDotProps = {
  day: StreakDay;
  isPerfectWeek: boolean;
  isPunched: boolean;
  isInteractive: boolean;
  onOpen: () => void;
};
