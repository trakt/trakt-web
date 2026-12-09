import * as m from '$lib/features/i18n/messages.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { toEpisodeRangeLabel } from '../grouping/toEpisodeRangeLabel.ts';

type HistoryPlayHeading = {
  title: string;
  subtitle: string | null;
};

function toEpisodeEntries(entries: ReadonlyArray<HistoryEntry>) {
  return entries.filter((entry) => entry.type === 'episode');
}

export function toHistoryPlayHeading(
  entries: ReadonlyArray<HistoryEntry>,
): HistoryPlayHeading {
  const entry = entries.at(0);
  if (!entry) return { title: '', subtitle: null };
  if (entry.type === 'movie')
    return { title: entry.movie.title, subtitle: null };

  if (entries.length > 1) {
    return {
      title: entry.show.title,
      subtitle: toEpisodeRangeLabel(toEpisodeEntries(entries)),
    };
  }

  const position = m.text_history_episode_single({
    season: entry.episode.season,
    number: entry.episode.number,
  });

  return {
    title: entry.show.title,
    subtitle: `${position} · ${entry.episode.title}`,
  };
}
