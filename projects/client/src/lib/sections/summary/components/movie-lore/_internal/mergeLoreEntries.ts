type YearedEntry = { item: { year: number | null } };

function isShowFirst(film: YearedEntry, show: YearedEntry) {
  const { year: filmYear } = film.item;
  const { year: showYear } = show.item;

  if (filmYear == null || showYear == null) return false;

  return showYear < filmYear;
}

export function mergeLoreEntries<F extends YearedEntry, S extends YearedEntry>(
  films: ReadonlyArray<F>,
  shows: ReadonlyArray<S>,
): ReadonlyArray<F | S> {
  const [film, ...restFilms] = films;
  const [show, ...restShows] = shows;

  if (!film) return shows;
  if (!show) return films;

  return isShowFirst(film, show)
    ? [show, ...mergeLoreEntries(films, restShows)]
    : [film, ...mergeLoreEntries(restFilms, shows)];
}
