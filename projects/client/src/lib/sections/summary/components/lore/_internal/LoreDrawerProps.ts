import type { LoreV2 } from '$lib/requests/models/LoreV2.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { RealityCheckVariant } from '$lib/requests/models/RealityCheckVariant.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type LoreDrawerProps = {
  lore: LoreV2;
  media: MovieEntry | ShowEntry;
  seasons: ReadonlyArray<Season>;
  realityCheck: RealityCheckVariant | null | undefined;
  isVip: boolean;
  onClose: () => void;
};
