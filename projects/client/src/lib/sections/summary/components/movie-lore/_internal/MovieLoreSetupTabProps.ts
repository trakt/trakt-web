import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import type { toLoreTitles } from './toLoreTitles.ts';

export type MovieLoreSetupTabProps = {
  lore: MovieLore;
  titles: ReturnType<typeof toLoreTitles>;
  isHistoryLoading: boolean;
};
