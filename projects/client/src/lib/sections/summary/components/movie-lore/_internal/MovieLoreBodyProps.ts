import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type MovieLoreBodyProps = {
  lore: MovieLore;
  media: MovieEntry | ShowEntry;
  isVip: boolean;
  activeTab: string;
  onTabChange: (value: string) => void;
  onReveal: () => void;
};
