import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { Snippet } from 'svelte';

export type RecapPlayerPillProps = {
  show: Pick<ShowEntry, 'id' | 'slug'>;
  seasons: ReadonlyArray<Season>;
  /** The recap pill without pictures. */
  fallback: Snippet;
};
