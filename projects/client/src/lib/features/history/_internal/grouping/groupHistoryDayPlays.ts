import { getDayKey } from '$lib/utils/date/getDayKey.ts';
import type { EpisodeActivityHistory } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import type { HistoryDayItem } from './models/HistoryDayItem.ts';

type GroupHistoryDayPlaysParams = {
  entries: ReadonlyArray<HistoryEntry>;
  isGrouped: boolean;
};

function isEpisode(entry: HistoryEntry): entry is EpisodeActivityHistory {
  return entry.type === 'episode';
}

function toPlay(entry: HistoryEntry): HistoryDayItem {
  return { type: 'play', key: entry.key, entry };
}

function toEpisodesByShow(entries: ReadonlyArray<HistoryEntry>) {
  return Map.groupBy(entries.filter(isEpisode), (entry) => entry.show.id);
}

export function groupHistoryDayPlays({
  entries,
  isGrouped,
}: GroupHistoryDayPlaysParams): ReadonlyArray<HistoryDayItem> {
  if (!isGrouped) return entries.map(toPlay);

  const episodesByShow = toEpisodesByShow(entries);

  return entries.flatMap((entry): HistoryDayItem[] => {
    if (!isEpisode(entry)) return [toPlay(entry)];

    const episodes = episodesByShow.get(entry.show.id) ?? [];
    if (episodes.length < 2) return [toPlay(entry)];
    if (episodes.at(0) !== entry) return [];

    const dayKey = getDayKey(entry.watchedAt);
    return [
      {
        type: 'stack',
        key: `stack-${entry.show.id}-${dayKey}`,
        entries: episodes,
      },
    ];
  });
}
