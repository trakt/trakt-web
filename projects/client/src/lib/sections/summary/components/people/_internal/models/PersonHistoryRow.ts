import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type PersonHistoryRow = {
  key: string;
  media: MediaEntry;
  state: 'watched' | 'watchlisted';
  /** Episodes seen, for a show the viewer has started. */
  episodes?: number;
  /** The viewer's own score, out of ten. */
  rating?: number;
};
