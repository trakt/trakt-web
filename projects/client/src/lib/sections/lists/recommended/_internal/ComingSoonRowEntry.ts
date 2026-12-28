import type { ComingSoonEntry } from './putFollowedFirst.ts';

export type ComingSoonRowEntry =
  | ComingSoonEntry
  | { key: 'follow-cast-crew'; type: 'follow-card' };
