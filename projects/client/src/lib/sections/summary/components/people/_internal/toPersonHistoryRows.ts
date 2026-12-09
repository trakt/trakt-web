import type { UserRatings } from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import type { UserWatchlist } from '$lib/features/auth/queries/currentUserWatchlistQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { MediaCredit } from '$lib/requests/models/MediaCredits.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { PersonHistoryRow } from './models/PersonHistoryRow.ts';

type ToPersonHistoryRowsProps = {
  credits: ReadonlyArray<MediaCredit>;
  history: UserHistory | Nil;
  watchlist: UserWatchlist | Nil;
  ratings: UserRatings | Nil;
  limit: number;
};

type Watched = { watchedAt: Date; episodes?: number };

function toWatched(media: MediaEntry, history: UserHistory): Watched | null {
  if (media.type === 'movie') {
    const movie = history.movies.get(media.id);
    return movie && movie.plays > 0 ? { watchedAt: movie.watchedAt } : null;
  }

  const show = history.shows.get(media.id);
  if (!show || show.episodes.length === 0) return null;

  return { watchedAt: show.watchedAt, episodes: show.episodes.length };
}

function toRating(media: MediaEntry, ratings: UserRatings | Nil) {
  const rated = media.type === 'movie' ? ratings?.movies : ratings?.shows;

  return rated?.get(media.id)?.rating;
}

function isWatchlisted(media: MediaEntry, watchlist: UserWatchlist | Nil) {
  const listed = media.type === 'movie' ? watchlist?.movies : watchlist?.shows;

  return listed?.has(media.id) ?? false;
}

/**
 * The viewer's own activity with a person's titles: what they watched, most
 * recent first, then what waits on their watchlist. The watchlist carries no
 * dates, so it cannot be interleaved by recency.
 */
export function toPersonHistoryRows({
  credits,
  history,
  watchlist,
  ratings,
  limit,
}: ToPersonHistoryRowsProps): PersonHistoryRow[] {
  if (!history) return [];

  const watched = credits
    .map((credit) => ({
      media: credit.media,
      watched: toWatched(credit.media, history),
    }))
    .flatMap(({ media, watched }) => (watched ? [{ media, watched }] : []))
    .toSorted(
      (a, b) => b.watched.watchedAt.getTime() - a.watched.watchedAt.getTime(),
    )
    .map(
      ({ media, watched }): PersonHistoryRow => ({
        key: media.key,
        media,
        state: 'watched',
        episodes: watched.episodes,
        rating: toRating(media, ratings),
      }),
    );

  const watchedKeys = new Set(watched.map((row) => row.key));

  const watchlisted = credits
    .filter((credit) => !watchedKeys.has(credit.media.key))
    .filter((credit) => isWatchlisted(credit.media, watchlist))
    .map(
      ({ media }): PersonHistoryRow => ({
        key: media.key,
        media,
        state: 'watchlisted',
      }),
    );

  return [...watched, ...watchlisted].slice(0, limit);
}
