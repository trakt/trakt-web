import type { LoreMovie } from '$lib/requests/models/LoreMovie.ts';
import type { LoreShow } from '$lib/requests/models/LoreShow.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';

type LorePreviouslyEntry = {
  key: string;
  type: 'movie' | 'show';
  item: LoreMovie | LoreShow;
  summary: string;
};

type LorePreviouslyParams = Pick<MovieLore, 'previously' | 'previouslyShows'>;

function isShowFirst(film: LorePreviouslyEntry, show: LorePreviouslyEntry) {
  const { year: filmYear } = film.item;
  const { year: showYear } = show.item;

  if (filmYear == null || showYear == null) return false;

  return showYear < filmYear;
}

function merge(
  films: ReadonlyArray<LorePreviouslyEntry>,
  shows: ReadonlyArray<LorePreviouslyEntry>,
): ReadonlyArray<LorePreviouslyEntry> {
  const [film, ...restFilms] = films;
  const [show, ...restShows] = shows;

  if (!film) return shows;
  if (!show) return films;

  return isShowFirst(film, show)
    ? [show, ...merge(films, restShows)]
    : [film, ...merge(restFilms, shows)];
}

export function toLorePreviously({
  previously,
  previouslyShows,
}: LorePreviouslyParams) {
  const films = previously.map(({ movie, summary }) => ({
    key: `previously-movie-${movie.id}`,
    type: 'movie' as const,
    item: movie,
    summary,
  }));
  const shows = previouslyShows.map(({ show, summary }) => ({
    key: `previously-show-${show.id}`,
    type: 'show' as const,
    item: show,
    summary,
  }));

  return merge(films, shows);
}
