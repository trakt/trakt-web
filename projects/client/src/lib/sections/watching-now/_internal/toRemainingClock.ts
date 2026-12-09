import { toPlaybackClock } from './toPlaybackClock.ts';
import { toWatchingProgress } from './toWatchingProgress.ts';

type ToRemainingClockParams = {
  startedAt: Date;
  expiresAt: Date;
  now: number;
};

/** The time left on a play as the Watching now panel shows it: "-38:12". */
export function toRemainingClock(params: ToRemainingClockParams): string {
  return `-${toPlaybackClock(toWatchingProgress(params).remaining)}`;
}
