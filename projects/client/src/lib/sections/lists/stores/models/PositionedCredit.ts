import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type { MediaCredit } from '$lib/requests/models/MediaCredits.ts';

export type PositionedCredit = {
  position: CrewPosition;
  credit: MediaCredit;
};
