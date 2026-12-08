import type { CleanupReason } from '$lib/requests/models/CleanupReason.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { CleanupTarget } from './CleanupTarget.ts';

export type CleanupDeckItem = {
  key: string;
  media: MovieEntry | ShowEntry;
  reasons: CleanupReason[];
  target: CleanupTarget;
};
