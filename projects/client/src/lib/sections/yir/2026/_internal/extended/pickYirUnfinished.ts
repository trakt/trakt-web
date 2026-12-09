import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { UpNextEntry } from '$lib/requests/models/UpNextEntry.ts';
import type { YirUnfinishedShow } from './YirUnfinishedShow.ts';

type PickYirUnfinishedParams = {
  entries: ReadonlyArray<UpNextEntry>;
  year: number;
  now: Date;
  history?: UserHistory | null;
};

const LIMIT = 3;
const STALE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

function latestHistoryWatch(
  history: UserHistory | null | undefined,
  showId: number,
): Date | null {
  const times =
    history?.shows
      .get(showId)
      ?.episodes.map((episode) => episode.watchedAt.getTime()) ?? [];

  return times.length === 0 ? null : new Date(Math.max(...times));
}

/**
 * Up to three shows last watched during the year, at least a month ago and
 * not finished, closest to done first. A show Up Next has no watch date for
 * falls back to its latest play in the history.
 */
export function pickYirUnfinished({
  entries,
  year,
  now,
  history,
}: PickYirUnfinishedParams): ReadonlyArray<YirUnfinishedShow> {
  const cutoff = now.getTime() - STALE_DAYS * DAY_MS;

  return entries
    .map((entry) => ({
      entry,
      lastWatchedAt:
        entry.lastWatchedAt ?? latestHistoryWatch(history, entry.show.id),
    }))
    .filter(
      ({ entry, lastWatchedAt }) =>
        lastWatchedAt != null &&
        lastWatchedAt.getFullYear() === year &&
        lastWatchedAt.getTime() <= cutoff &&
        entry.total > 0 &&
        entry.completed > 0 &&
        entry.completed < entry.total,
    )
    .sort(
      (a, b) =>
        b.entry.completed / b.entry.total - a.entry.completed / a.entry.total,
    )
    .slice(0, LIMIT)
    .flatMap(({ entry, lastWatchedAt }) =>
      lastWatchedAt == null
        ? []
        : [
            {
              key: entry.show.key,
              slug: entry.show.slug,
              title: entry.show.title,
              poster: entry.show.poster.url.thumb,
              season: entry.season,
              episode: entry.number,
              completed: entry.completed,
              total: entry.total,
              lastWatchedAt,
            },
          ],
    );
}
