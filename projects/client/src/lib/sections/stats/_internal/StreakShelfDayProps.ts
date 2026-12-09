import type { StreakShelfDay } from './models/StreakShelfDay.ts';

export type StreakShelfDayProps = {
  day: StreakShelfDay;
  isPerfectWeek: boolean;
  isCompact: boolean;
  isInteractive: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onOpenDay: () => void;
  onOpenItem: () => void;
};
