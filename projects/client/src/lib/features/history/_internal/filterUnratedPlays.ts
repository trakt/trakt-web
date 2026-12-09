import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';

export function filterUnratedPlays(
  entries: ReadonlyArray<HistoryEntry>,
  isRated: (entry: HistoryEntry) => boolean,
): HistoryEntry[] {
  return entries.filter((entry) => !isRated(entry));
}
