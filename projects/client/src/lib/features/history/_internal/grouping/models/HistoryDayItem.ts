import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import type { EpisodeActivityHistory } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';

export type HistoryDayItem =
  | { type: 'play'; key: string; entry: HistoryEntry }
  | {
      type: 'stack';
      key: string;
      entries: ReadonlyArray<EpisodeActivityHistory>;
    };
