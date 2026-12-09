import type { AwardNomination } from './AwardNomination.ts';

export type AwardDecade = {
  key: string;
  decade: number;
  entries: ReadonlyArray<AwardNomination>;
  wins: number;
};
