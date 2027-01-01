import type {
  LoreV2Chapter,
  LoreV2Story,
} from '$lib/requests/models/LoreV2.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { LoreStoryPlace } from './LoreStoryPlace.ts';
import type { LoreWatch } from './LoreWatch.ts';

export type LoreFullStoryProps = {
  story: LoreV2Story;
  chapters: ReadonlyArray<LoreV2Chapter>;
  media: MovieEntry | ShowEntry;
  watch: LoreWatch;
  isVip: boolean;
  start?: LoreStoryPlace;
  onReveal: () => void;
  onReadMore: (chapter: LoreV2Chapter, place: LoreStoryPlace) => void;
  onComplete: () => void;
  onClose: () => void;
};
