import type { Snippet } from 'svelte';
import type { CalendarOrder } from './CalendarOrder.ts';
import type { CalendarPeriod } from './CalendarPeriod.ts';
import type { CalendarView } from './CalendarView.ts';

export type CalendarBoardLayoutProps<T> = {
  activeDate: Date;
  isLoading: boolean;
  item: Snippet<[T]>;
  period?: Snippet<[CalendarPeriod<T>]>;
  layout?: 'list' | 'grid';
  order?: CalendarOrder;
  view?: CalendarView;
  periods: ReadonlyArray<CalendarPeriod<T>>;
  onLoadMore: () => void;
  isInitialLoad: boolean;
  isLoadingAbove: boolean;
  skipInitialScroll?: boolean;
  onLoadPrevious: () => boolean;
};
