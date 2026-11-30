import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import type { toLoreTitles } from './toLoreTitles.ts';

export type MovieLoreWatchFirstProps = {
  watchFirst: NonNullable<MovieLore['watchFirst']>;
  titles: ReturnType<typeof toLoreTitles>;
  isLoading: boolean;
};
