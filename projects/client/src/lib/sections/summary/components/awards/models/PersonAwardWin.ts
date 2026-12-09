import type { AwardCeremonyKey } from '$lib/requests/models/AwardCeremonyKey.ts';
import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';

/** Everything one person won for a title, the most prestigious win first. */
export type PersonAwardWin = {
  person: NonNullable<AwardEntry['person']>;
  wins: ReadonlyArray<{
    key: string;
    ceremony: AwardCeremonyKey;
    category: string;
  }>;
};
