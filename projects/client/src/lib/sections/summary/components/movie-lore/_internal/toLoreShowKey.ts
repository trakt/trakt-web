import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { toLoreShows } from '../toLoreShows.ts';

export function toLoreShowKey(lore: MovieLore): string {
  return toLoreShows(lore)
    .map(({ id }) => id)
    .join(',');
}
