import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';

export type AwardRowProps = {
  entry: AwardEntry;
  variant: 'title' | 'person';
  people?: ReadonlyArray<NonNullable<AwardEntry['person']>>;
};
