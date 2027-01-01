import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { RealityCheckVariant } from '$lib/requests/models/RealityCheckVariant.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { Snippet } from 'svelte';

export type LoreDrawerHostProps = {
  media: MovieEntry | ShowEntry;
  seasons?: ReadonlyArray<Season>;
  realityCheck?: RealityCheckVariant | null | undefined;
  onClose: () => void;
  fallback: Snippet;
};
