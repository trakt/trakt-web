import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';

export type HistoryLivePlay = {
  entry: HistoryEntry;
  startedAt: Date;
  expiresAt: Date;
};
