import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type LoreRecapProps = {
  lore: MovieLore;
  media: MovieEntry | ShowEntry;
  onReveal: () => void;
};
