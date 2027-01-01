import type { Season } from '$lib/requests/models/Season.ts';
import type { RecapScenes } from '$lib/requests/models/RecapScenes.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type RecapPlayerProps = {
  show: ShowEntry;
  seasons: ReadonlyArray<Season>;
  recaps: ReadonlyArray<RecapScenes>;
  /** The card to open on. Without it the recap starts at its title card. */
  startKey?: string;
  storyOffer?: { label: string; isLocked: boolean; onPlay: () => void };
  /** Reached the ending for the first time. */
  onComplete: () => void;
  onClose: () => void;
};
