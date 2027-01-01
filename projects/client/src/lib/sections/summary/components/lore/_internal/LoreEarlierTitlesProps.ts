import type { MovieLore } from '$lib/requests/models/MovieLore.ts';

export type LoreEarlierTitlesProps = {
  lore: MovieLore;
  hasWatched: boolean;
  isRecapFocused: boolean;
  onRecap: () => void;
};
