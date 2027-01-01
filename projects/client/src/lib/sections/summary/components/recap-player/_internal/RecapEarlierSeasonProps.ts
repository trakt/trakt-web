import type { RecapScenes } from '$lib/requests/models/RecapScenes.ts';
import type { SeasonRecap } from '$lib/requests/models/SeasonRecap.ts';

export type RecapEarlierSeasonProps = {
  recap: SeasonRecap;
  scenes: RecapScenes;
  onPlay: (key: string) => void;
};
