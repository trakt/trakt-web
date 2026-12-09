import type { NowPlayingItem } from '$lib/requests/models/NowPlayingItem.ts';
import type { ActivityHistory } from '$lib/requests/queries/users/activityHistoryQuery.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { WatchedItem } from '../models/WatchedItem.ts';

/**
 * What was played, whether it is playing now or sits in the history, with the
 * link the Watching now panel opens: the episode drawer or the movie page.
 */
export function toWatchedItem(
  source: NowPlayingItem | ActivityHistory,
): WatchedItem {
  if (source.type === 'movie') {
    const movie = 'media' in source ? source.media : source.movie;

    return {
      type: 'movie',
      title: movie.title,
      href: UrlBuilder.movie(movie.slug),
    };
  }

  const episode = 'media' in source ? source.media : source.episode;

  return {
    type: 'episode',
    title: source.show.title,
    season: episode.season,
    number: episode.number,
    href: UrlBuilder.episodeDrawer(
      source.show.slug,
      episode.season,
      episode.number,
    ),
  };
}
