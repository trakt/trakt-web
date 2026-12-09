import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

const COMMENTS_VIEW = 'comments';

export function toHistoryCommentLink(entry: HistoryEntry): string {
  switch (entry.type) {
    case 'movie':
      return UrlBuilder.movie(entry.movie.slug, { view: COMMENTS_VIEW });
    case 'episode':
      return UrlBuilder.episodeDrawer(
        entry.show.slug,
        entry.episode.season,
        entry.episode.number,
      );
  }
}
