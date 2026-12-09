import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';

type AwardPerson = NonNullable<AwardEntry['person']>;

/** One nomination: a ceremony's category for one work, with everyone it credits. */
export type AwardNomination = {
  key: string;
  category: string;
  ceremony: AwardEntry['ceremony'];
  year: number;
  won: boolean | null;
  media?: AwardEntry['media'];
  people: ReadonlyArray<AwardPerson>;
};
