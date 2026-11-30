import type { LoreShow } from '$lib/requests/models/LoreShow.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';

type LoreShows = Pick<MovieLore, 'watchFirst' | 'previouslyShows'>;

export function toLoreShows({
  watchFirst,
  previouslyShows,
}: LoreShows): LoreShow[] {
  return dedupe(
    ({ id }) => id,
    [...(watchFirst?.shows ?? [])],
    previouslyShows.map(({ show }) => show),
  );
}
