import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';

export type HistoryMenuTarget = {
  entries: ReadonlyArray<HistoryEntry>;
};
