import type { LoreV2Story } from '$lib/requests/models/LoreV2.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { LoreWatch } from './LoreWatch.ts';

export type LoreFullStoryProps = {
  story: LoreV2Story;
  media: MovieEntry | ShowEntry;
  watch: LoreWatch;
  isVip: boolean;
  onReveal: () => void;
  onComplete: () => void;
  onClose: () => void;
};
