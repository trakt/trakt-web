import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type PersonKnownForRow = {
  key: string;
  media: MediaEntry;
  /** The character played, or the job done. */
  role: string;
};
