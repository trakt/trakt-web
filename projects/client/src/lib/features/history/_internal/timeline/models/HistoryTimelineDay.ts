import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import type { PlaySummary } from '../../models/PlaySummary.ts';

export type HistoryTimelineDay = {
  key: string;
  date: Date;
  items: ReadonlyArray<HistoryEntry>;
  summary: PlaySummary;
  isToday: boolean;
  isYesterday: boolean;
  hasLive: boolean;
};
