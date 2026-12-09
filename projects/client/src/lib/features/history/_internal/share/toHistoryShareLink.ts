import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

export function toHistoryShareLink(entry: HistoryEntry): string {
  if (entry.type === 'movie') return UrlBuilder.movie(entry.movie.slug);

  return UrlBuilder.episode(
    entry.show.slug,
    entry.episode.season,
    entry.episode.number,
  );
}
