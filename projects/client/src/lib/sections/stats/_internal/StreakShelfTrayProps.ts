import type { StreakShelfDay } from './models/StreakShelfDay.ts';

export type StreakShelfTrayProps = {
  day: StreakShelfDay;
  isPerfectWeek: boolean;
  onOpenItem: () => void;
};
