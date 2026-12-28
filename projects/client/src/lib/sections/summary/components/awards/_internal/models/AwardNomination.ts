import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';

export type AwardNomination = AwardEntry & {
  people: ReadonlyArray<NonNullable<AwardEntry['person']>>;
};
