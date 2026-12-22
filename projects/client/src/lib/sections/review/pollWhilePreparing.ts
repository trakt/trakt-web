import { refetchQuery } from '$lib/features/query/refetchQuery.ts';
import {
  distinctUntilChanged,
  ignoreElements,
  interval,
  map,
  merge,
  type Observable,
  of,
  pairwise,
  startWith,
  switchMap,
  takeUntil,
  tap,
  timer,
} from 'rxjs';
import type { PreparingState } from './PreparingState.ts';

type PollWhilePreparingParams = {
  query: Parameters<typeof refetchQuery>[0];
  isPreparing: Observable<boolean>;
  pollInterval: number;
  delayedAfter: number;
  timeout: number;
  onReady: () => void;
};

export function pollWhilePreparing({
  query,
  isPreparing: isPreparing$,
  pollInterval,
  delayedAfter,
  timeout,
  onReady,
}: PollWhilePreparingParams): Observable<PreparingState | null> {
  return isPreparing$.pipe(
    distinctUntilChanged(),
    startWith(false),
    pairwise(),
    tap(([wasPreparing, isPreparing]) => {
      if (wasPreparing && !isPreparing) onReady();
    }),
    switchMap(([, isPreparing]) =>
      isPreparing
        ? merge(
            of<PreparingState>('preparing'),
            timer(delayedAfter).pipe(map((): PreparingState => 'delayed')),
            interval(pollInterval).pipe(
              takeUntil(timer(timeout)),
              tap(() => refetchQuery(query)),
              ignoreElements(),
            ),
          )
        : of(null),
    ),
  );
}
