import type { ComingSoonEntry } from '$lib/requests/models/ComingSoonEntry.ts';

export type ComingSoonRowEntry =
  | ComingSoonEntry
  | { key: 'follow-cast-crew'; type: 'follow-card' };
