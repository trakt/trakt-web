import { DRAWER_VIEW_PARAM } from '$lib/components/drawer/constants/index.ts';
import { SummaryDrawers } from '$lib/sections/summary/SummaryDrawers.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

export function toHistoryCommentsHref(entry: HistoryEntry): string | null {
  switch (entry.type) {
    case 'movie':
      return UrlBuilder.movie(entry.movie.slug, {
        [DRAWER_VIEW_PARAM]: SummaryDrawers.Comments,
      });
    case 'episode':
      return UrlBuilder.episodeDrawer(
        entry.show.slug,
        entry.episode.season,
        entry.episode.number,
      );
    default:
      return null;
  }
}
