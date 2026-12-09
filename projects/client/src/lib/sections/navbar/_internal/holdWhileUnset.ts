import {
  map,
  type Observable,
  of,
  startWith,
  switchMap,
  tap,
  timer,
} from 'rxjs';

type HoldWhileUnsetParams<T> = {
  source: Observable<T>;
  isUnset: (value: T) => boolean;
  holdMs: number;
};

/*
  A page leaving resets the navbar a beat before the next page sets it again.
  Holding the last set value through that gap keeps whatever rendered from it
  mounted, so it can move instead of being torn down and rebuilt.
*/
export function holdWhileUnset<T>({
  source,
  isUnset,
  holdMs,
}: HoldWhileUnsetParams<T>): Observable<T> {
  if (holdMs <= 0) return source;

  let lastSet: T | undefined;

  return source.pipe(
    switchMap((value) => {
      if (!isUnset(value)) {
        lastSet = value;
        return of(value);
      }

      if (lastSet === undefined) return of(value);

      return timer(holdMs).pipe(
        tap(() => {
          lastSet = undefined;
        }),
        map(() => value),
        startWith(lastSet),
      );
    }),
  );
}
