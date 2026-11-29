import * as m from '$lib/features/i18n/messages.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';

type EarlierTitles = Pick<
  MovieLore,
  'earlier' | 'watchFirst' | 'previouslyShows'
>;

function toFilmsLabel(count: number) {
  return count === 1
    ? m.text_movie_lore_films_count_one({ count })
    : m.text_movie_lore_films_count_other({ count });
}

function toShowsLabel(count: number) {
  return count === 1
    ? m.text_movie_lore_shows_count_one({ count })
    : m.text_movie_lore_shows_count_other({ count });
}

function toEarlierFilmsLabel(count: number) {
  return count === 1
    ? m.text_movie_lore_earlier_films_one({ count })
    : m.text_movie_lore_earlier_films_other({ count });
}

export function toEarlierTitlesLabel({
  earlier,
  watchFirst,
  previouslyShows,
}: EarlierTitles) {
  const filmCount = earlier.length;
  const showCount = new Set([
    ...(watchFirst?.shows ?? []).map(({ id }) => id),
    ...previouslyShows.map(({ show }) => show.id),
  ]).size;

  if (showCount === 0) {
    return filmCount === 0 ? null : toEarlierFilmsLabel(filmCount);
  }

  if (filmCount === 0) {
    return toShowsLabel(showCount);
  }

  return m.text_recap_meta_pair({
    first: toFilmsLabel(filmCount),
    second: toShowsLabel(showCount),
  });
}
