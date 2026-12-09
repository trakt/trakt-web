import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { getDayKey } from '$lib/utils/date/getDayKey.ts';
import { episodeActivityTitle } from '$lib/utils/intl/episodeActivityTitle.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { StreakWeek } from './computeStreakWeek.ts';
import type { StreakShelfDay } from './models/StreakShelfDay.ts';
import type { StreakShelfItem } from './models/StreakShelfItem.ts';

type ToStreakShelfDaysParams = {
  week: StreakWeek;
  entries: ReadonlyArray<HistoryEntry>;
};

function toItem(entry: HistoryEntry): StreakShelfItem {
  if (entry.type === 'movie') {
    return {
      key: entry.key,
      title: entry.movie.title,
      poster: entry.movie.poster.url.thumb,
      href: UrlBuilder.history.movie(entry.movie.slug),
      watchedAt: entry.watchedAt,
    };
  }

  return {
    key: entry.key,
    title: episodeActivityTitle(entry.episode, entry.show),
    poster: entry.show.poster.url.thumb,
    href: UrlBuilder.history.episode(
      entry.show.slug,
      entry.episode.season,
      entry.episode.number,
    ),
    watchedAt: entry.watchedAt,
  };
}

const byLatest = (a: StreakShelfItem, b: StreakShelfItem) =>
  b.watchedAt.getTime() - a.watchedAt.getTime();

function groupByDay(
  items: ReadonlyArray<StreakShelfItem>,
): ReadonlyMap<string, ReadonlyArray<StreakShelfItem>> {
  return items.reduce((groups, item) => {
    const key = getDayKey(item.watchedAt);
    return groups.set(key, [...(groups.get(key) ?? []), item]);
  }, new Map<string, ReadonlyArray<StreakShelfItem>>());
}

export function toStreakShelfDays({
  week,
  entries,
}: ToStreakShelfDaysParams): ReadonlyArray<StreakShelfDay> {
  const itemsByDay = groupByDay(entries.map(toItem));

  return week.days.map((day) => {
    const items = [...(itemsByDay.get(getDayKey(day.date)) ?? [])].toSorted(
      byLatest,
    );
    const count = items.length || day.count;

    return {
      date: day.date,
      count,
      isDone: count > 0,
      isToday: day.isToday,
      isFuture: day.isFuture,
      items,
    };
  });
}
