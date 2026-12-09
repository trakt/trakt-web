import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { UpcomingEpisodeEntry } from '$lib/requests/queries/calendars/upcomingEpisodesQuery.ts';

const DECK_SIZE = 3;

type PeekCard = {
  key: string;
  src: string;
};

type PeekStack = {
  cards: ReadonlyArray<PeekCard>;
  remaining: number;
};

function toFanart(entry: MediaEntry | UpcomingEpisodeEntry) {
  return 'show' in entry ? entry.show.cover.url.thumb : entry.cover.url.thumb;
}

export function toPeekStack(
  entries: ReadonlyArray<MediaEntry | UpcomingEpisodeEntry>,
): PeekStack {
  return {
    cards: entries
      .slice(0, DECK_SIZE)
      .map((entry) => ({ key: entry.key, src: toFanart(entry) })),
    remaining: Math.max(0, entries.length - DECK_SIZE),
  };
}
