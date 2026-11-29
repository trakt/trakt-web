import type { MovieLore } from '$lib/requests/models/MovieLore.ts';

export function toLoreShowKey(lore: MovieLore): string {
  return [
    ...(lore.watchFirst?.shows ?? []),
    ...lore.previouslyShows.map(({ show }) => show),
  ]
    .map(({ id }) => id)
    .join(',');
}
