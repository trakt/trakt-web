import * as m from '$lib/features/i18n/messages.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { toPluralMessage } from '$lib/utils/formatting/string/toPluralMessage.ts';
import { toLoreShows } from './toLoreShows.ts';

type EarlierTitles = Pick<
  MovieLore,
  'earlier' | 'watchFirst' | 'previouslyShows'
>;

function toFilmsLabel(count: number) {
  return toPluralMessage(
    count,
    m.text_movie_lore_films_count_one,
    m.text_movie_lore_films_count_other,
  );
}

function toShowsLabel(count: number) {
  return toPluralMessage(
    count,
    m.text_movie_lore_shows_count_one,
    m.text_movie_lore_shows_count_other,
  );
}

function toEarlierFilmsLabel(count: number) {
  return toPluralMessage(
    count,
    m.text_movie_lore_earlier_films_one,
    m.text_movie_lore_earlier_films_other,
  );
}

export function toEarlierTitlesLabel({
  earlier,
  watchFirst,
  previouslyShows,
}: EarlierTitles) {
  const filmCount = earlier.length;
  const showCount = toLoreShows({ watchFirst, previouslyShows }).length;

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
