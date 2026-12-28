import { time } from '$lib/utils/timing/time.ts';
import {
  debounce,
  distinctUntilChanged,
  map,
  type OperatorFunction,
  of,
  pairwise,
  pipe,
  startWith,
  timer,
} from 'rxjs';
import { toGroupKey } from './toGroupKey.ts';

const SETTLE_DELAY = time.seconds(0.4);

export function settleGroup<T extends { id: number }>(): OperatorFunction<
  ReadonlyArray<T>,
  ReadonlyArray<T>
> {
  return pipe(
    distinctUntilChanged((a, b) => toGroupKey(a) === toGroupKey(b)),
    startWith([]),
    pairwise(),
    debounce(([previous]) =>
      previous.length > 0 ? timer(SETTLE_DELAY) : of(null),
    ),
    map(([, members]) => members),
  );
}
