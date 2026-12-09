import { time } from '$lib/utils/timing/time.ts';
import { defer, interval, map, shareReplay, startWith } from 'rxjs';

const clock = defer(() =>
  interval(time.seconds(1)).pipe(
    map(() => Date.now()),
    startWith(Date.now()),
  ),
).pipe(
  /*
    Replayed, not just shared: a countdown that mounts after the clock
    started gets the time now, not on the next tick - without it the first
    second of every newly opened row read NaN.
  */
  shareReplay({ bufferSize: 1, refCount: true }),
);

export function useWatchingClock() {
  return clock;
}
