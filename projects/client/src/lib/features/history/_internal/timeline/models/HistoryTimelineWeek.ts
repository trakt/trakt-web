import type { PlaySummary } from '../../models/PlaySummary.ts';
import type { HistoryTimelineDay } from './HistoryTimelineDay.ts';

export type HistoryTimelineWeek = {
  key: string;
  start: Date;
  days: ReadonlyArray<HistoryTimelineDay>;
  summary: PlaySummary;
};
