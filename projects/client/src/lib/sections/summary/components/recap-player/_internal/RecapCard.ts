import type { RecapMoment } from '$lib/requests/models/RecapMoment.ts';
import type { RecapStanding } from '$lib/requests/models/RecapStanding.ts';
import type { RecapStill } from '$lib/requests/models/RecapStill.ts';

type RecapCardBase = {
  key: string;
  season: number;
  seconds: number;
  /** A moment without its own still keeps the one before it. */
  still: RecapStill | null;
};

export type RecapCard = RecapCardBase &
  (
    | { kind: 'title' }
    | { kind: 'moment'; moment: RecapMoment; opensSeason: boolean }
    | { kind: 'standing'; standing: RecapStanding; opensPart: boolean }
  );
