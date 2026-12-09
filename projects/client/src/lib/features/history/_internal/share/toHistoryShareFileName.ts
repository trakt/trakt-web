import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';

export function toHistoryShareFileName(entry: HistoryEntry): string {
  const slug =
    entry.type === 'movie'
      ? entry.movie.slug
      : `${entry.show.slug}-s${entry.episode.season}e${entry.episode.number}`;

  return `trakt-${slug}.png`;
}
