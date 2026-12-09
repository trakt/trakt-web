import type { StreakShelfItem } from './StreakShelfItem.ts';

export type StreakShelfDay = {
  readonly date: Date;
  readonly count: number;
  readonly isDone: boolean;
  readonly isToday: boolean;
  readonly isFuture: boolean;
  readonly items: ReadonlyArray<StreakShelfItem>;
};
