import * as m from '$lib/features/i18n/messages.ts';
import { toCanonicalEntry } from '$lib/features/intl-overlay/toCanonicalEntry.ts';
import type { FavoritedEntry } from '$lib/requests/models/FavoritedEntry.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import type { ProgressEntry } from '$lib/requests/models/ProgressEntry.ts';
import { toSortableTitle } from '$lib/utils/formatting/string/toSortableTitle.ts';
import { getLocale, languageTag } from '$lib/features/i18n/index.ts';
import { isMaxDate } from '$lib/utils/date/isMaxDate.ts';
import { toHumanDay } from '$lib/utils/formatting/date/toHumanDay.ts';
import { toHumanDuration } from '$lib/utils/formatting/date/toHumanDuration.ts';
import { toTraktRating } from '$lib/utils/formatting/number/toTraktRating.ts';
import { toUserRating } from '$lib/utils/formatting/number/toUserRating.ts';
import type { SortBy } from '../models/SortBy.ts';

export type SortInput = ListItem | FavoritedEntry | ProgressEntry;

function isFavorited(item: SortInput): item is FavoritedEntry {
  return 'favoritedAt' in item;
}

function isProgress(item: SortInput): item is ProgressEntry {
  return 'type' in item && (item.type === 'watched' || item.type === 'dropped');
}

function getAddedAt(item: SortInput): Date | undefined {
  if (isFavorited(item)) return item.favoritedAt;
  if (isProgress(item)) {
    return item.type === 'watched'
      ? (item.lastWatchedAt ?? undefined)
      : item.hiddenAt;
  }
  return item.listedAt;
}

function getListItemEntry(item: ListItem) {
  switch (item.type) {
    case 'movie':
    case 'show':
      return item.entry;
    case 'episode':
      return item.entry.episode;
    case 'season':
      return item.entry.season;
  }
}

function getRuntimeMinutes(item: SortInput): number {
  if (isProgress(item)) {
    return item.show.totalRuntime;
  }

  if (isFavorited(item)) {
    const { item: media } = item;
    return 'totalRuntime' in media ? media.totalRuntime : media.runtime;
  }

  switch (item.type) {
    case 'movie':
      return item.entry.runtime;
    case 'show':
      return item.entry.totalRuntime;
    case 'episode':
      return item.entry.episode.runtime;
    case 'season':
      return isNaN(item.entry.season.totalRuntime)
        ? item.entry.show.runtime * item.entry.season.episodes.count
        : item.entry.season.totalRuntime;
  }
}

function getAirDate(item: SortInput): Date {
  if (isProgress(item)) return item.show.effectiveReleaseDate;
  if (isFavorited(item)) return item.item.airDate;
  return getListItemEntry(item).airDate;
}

function getTitle(item: SortInput): string {
  if (isProgress(item)) return item.show.title;
  if (isFavorited(item)) return item.item.title;

  switch (item.type) {
    case 'movie':
    case 'show':
      return item.entry.title;
    case 'episode':
      return item.entry.episode.title;
    case 'season':
      return item.entry.show.title;
  }
}

function getRating(item: SortInput): number | null | undefined {
  if (isProgress(item)) return item.show.rating;
  if (isFavorited(item)) return item.item.rating;
  return getListItemEntry(item).rating;
}

function getRank(item: SortInput): number | undefined {
  return 'rank' in item ? item.rank : undefined;
}

export function formatSortValue(
  item: SortInput,
  sortBy?: SortBy,
  userRating?: number,
) {
  if (!sortBy) {
    return;
  }

  switch (sortBy) {
    case 'added': {
      const addedAt = getAddedAt(item);
      return addedAt
        ? toHumanDay({
            date: addedAt,
            locale: getLocale(),
            format: 'short',
          })
        : undefined;
    }
    case 'runtime': {
      const runtime = getRuntimeMinutes(item);
      return toHumanDuration({ minutes: runtime }, languageTag());
    }
    case 'released': {
      const airDate = getAirDate(item);
      return isMaxDate(airDate)
        ? m.tag_text_tba()
        : toHumanDay({ date: airDate, locale: getLocale(), format: 'short' });
    }
    case 'percentage': {
      const rating = getRating(item);
      return rating ? `${toTraktRating(rating, getLocale())}` : undefined;
    }
    case 'my_rating':
      return userRating != null
        ? toUserRating(userRating, getLocale())
        : undefined;
    case 'title':
      return toSortableTitle(
        getTitle(toCanonicalEntry(item)),
      )[0]?.toUpperCase();
    case 'rank': {
      const rank = getRank(item);
      return rank == null ? undefined : `#${rank}`;
    }
    case 'for_you':
    case 'cleanup':
      return undefined;
  }
}

export function groupByFirstLetter(item: SortInput): string {
  return formatSortValue(item, 'title') ?? '#';
}

export function groupByAdded(item: SortInput): string {
  const addedAt = getAddedAt(item);
  return addedAt ? String(addedAt.getFullYear()) : '#';
}

export function groupByReleased(item: SortInput): string {
  const airDate = getAirDate(item);
  return isMaxDate(airDate) ? m.tag_text_tba() : String(airDate.getFullYear());
}
