import { time } from '$lib/utils/timing/time.ts';
import {
  debounce,
  map,
  type MonoTypeOperatorFunction,
  of,
  pipe,
  timeInterval,
  timer,
} from 'rxjs';

const SETTLE_DELAY = time.seconds(0.3);

/**
 * Passes a lone value straight through. Values that follow each other faster
 * than the settle delay wait until the run ends, and only the last one passes.
 */
export function settleNavigation<T>(): MonoTypeOperatorFunction<T> {
  return pipe(
    timeInterval(),
    map(({ value, interval }, index) => ({
      value,
      isRapid: index > 0 && interval < SETTLE_DELAY,
    })),
    debounce(({ isRapid }) => (isRapid ? timer(SETTLE_DELAY) : of(null))),
    map(({ value }) => value),
  );
}
