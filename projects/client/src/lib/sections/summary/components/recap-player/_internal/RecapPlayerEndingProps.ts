import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { RecapPlayerProps } from './RecapPlayerProps.ts';
import type { RecapEnding } from './toRecapEnding.ts';

export type RecapPlayerEndingProps = {
  show: ShowEntry;
  ending: RecapEnding;
  storyOffer: RecapPlayerProps['storyOffer'];
  onReplay: () => void;
};
