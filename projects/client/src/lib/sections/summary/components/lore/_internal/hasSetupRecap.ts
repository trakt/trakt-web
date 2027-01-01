import type { MovieLore } from '$lib/requests/models/MovieLore.ts';

export function hasSetupRecap({
  watchFirst,
  previously,
  previouslyShows,
  locked,
}: MovieLore) {
  return (
    watchFirst !== null ||
    previously.length > 0 ||
    previouslyShows.length > 0 ||
    (locked?.previously ?? 0) > 0
  );
}
