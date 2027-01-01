import type { Season } from '$lib/requests/models/Season.ts';
import type { SeasonRecap } from '$lib/requests/models/SeasonRecap.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { ShowRecapStory } from '$lib/requests/models/ShowRecapStory.ts';

export type RecapEarlierSeasonsProps = {
  show: ShowEntry;
  seasons: ReadonlyArray<Season>;
  segments: ShowRecapStory['segments'];
  /** Undefined until all loaded. A season without pictures shows its segment. */
  recaps: ReadonlyArray<SeasonRecap> | undefined;
  onPlay: (key: string) => void;
};
