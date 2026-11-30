import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type SeasonRecapDrawerHostProps = {
  show: ShowEntry;
  seasons: ReadonlyArray<Season>;
  onClose: () => void;
};
