import type { MediaSocialQueryTarget } from '$lib/requests/queries/media/mediaSocialQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';

export function toSocialTarget(
  entry: HistoryEntry,
): MediaSocialQueryTarget | null {
  switch (entry.type) {
    case 'movie':
      return { type: 'movie', slug: entry.movie.slug };
    case 'episode':
      return {
        type: 'episode',
        slug: entry.show.slug,
        season: entry.episode.season,
        episode: entry.episode.number,
      };
    default:
      return null;
  }
}
