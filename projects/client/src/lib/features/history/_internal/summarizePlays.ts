import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import type { PlaySummary } from './models/PlaySummary.ts';

function toRuntime(entry: HistoryEntry): number {
  const runtime =
    entry.type === 'movie' ? entry.movie.runtime : entry.episode.runtime;

  return Number.isFinite(runtime) ? runtime : 0;
}

export function summarizePlays(
  entries: ReadonlyArray<HistoryEntry>,
): PlaySummary {
  return {
    plays: entries.length,
    minutes: entries.reduce((total, entry) => total + toRuntime(entry), 0),
  };
}
