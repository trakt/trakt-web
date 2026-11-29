import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { mergeLoreEntries } from './mergeLoreEntries.ts';

type LorePreviouslyParams = Pick<MovieLore, 'previously' | 'previouslyShows'>;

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

  return mergeLoreEntries(films, shows);
}
