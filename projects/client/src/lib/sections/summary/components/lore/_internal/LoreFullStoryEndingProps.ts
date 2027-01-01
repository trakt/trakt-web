import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type LoreFullStoryEndingProps = {
  kind: 'spoiler' | 'vip' | 'end';
  media: MovieEntry | ShowEntry;
  hasStarted: boolean;
  lockedCount: number;
  onReveal: () => void;
  onReplay: () => void;
  onClose: () => void;
};
