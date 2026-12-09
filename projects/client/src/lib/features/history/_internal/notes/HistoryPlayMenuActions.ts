import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';

export type HistoryPlayMenuActions = {
  editNote: (entry: HistoryEntry) => void;
  share: (entries: ReadonlyArray<HistoryEntry>) => void;
};
