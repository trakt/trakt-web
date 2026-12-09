import type { AwardCeremonyKey } from '$lib/requests/models/AwardCeremonyKey.ts';
import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import type { AwardNomination } from './AwardNomination.ts';
import type { AwardSeasonPhase } from './AwardSeasonPhase.ts';

export type AwardGroup = {
  id: string;
  key: AwardCeremonyKey;
  name: string;
  isFestival: boolean;
  /** One per credited person, as the API sends them. */
  entries: ReadonlyArray<AwardEntry>;
  /** One per nomination: wins first, then by category. */
  nominationList: ReadonlyArray<AwardNomination>;
  wins: number;
  nominations: number;
  years: ReadonlyArray<number>;
  heldAt: Date | Nil;
  phase: AwardSeasonPhase;
};
