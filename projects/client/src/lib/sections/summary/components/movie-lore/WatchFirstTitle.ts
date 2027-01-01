import type { LoreMovie } from '$lib/requests/models/LoreMovie.ts';
import type { LoreShow } from '$lib/requests/models/LoreShow.ts';

export type WatchFirstTitle = {
  key: string;
  type: 'movie' | 'show';
  item: LoreMovie | LoreShow;
  isSeen: boolean;
};
