import type { MovieLore } from '$lib/requests/models/MovieLore.ts';

type LoreRecaps = Pick<
  MovieLore,
  'watchFirst' | 'setup' | 'previously' | 'previouslyShows' | 'locked'
>;

export function hasLoreRecap({
  watchFirst,
  setup,
  previously,
  previouslyShows,
  locked,
}: LoreRecaps) {
  return (
    (watchFirst !== null && setup.length > 0) ||
    previously.length > 0 ||
    previouslyShows.length > 0 ||
    (locked?.previously ?? 0) > 0
  );
}
