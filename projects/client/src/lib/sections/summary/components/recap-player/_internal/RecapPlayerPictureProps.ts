import type { RecapStill } from '$lib/requests/models/RecapStill.ts';

export type RecapPlayerPictureProps = {
  still: RecapStill | null;
  portraits: ReadonlyArray<HttpsUrl>;
  cover: HttpsUrl;
  seconds: number;
  move: number;
  isActive: boolean;
  isRunning: boolean;
  isFrozen: boolean;
  isDimmed: boolean;
};
