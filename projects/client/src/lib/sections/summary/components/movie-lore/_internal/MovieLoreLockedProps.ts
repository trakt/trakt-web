import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';

export type MovieLoreLockedProps = {
  locked: MovieLore['locked'];
  hasEarlier: boolean;
  type: MediaType;
};
