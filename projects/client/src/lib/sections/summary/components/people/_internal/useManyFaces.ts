import { useQuery } from '$lib/features/query/useQuery.ts';
import { portraitTokenQuery } from '$lib/requests/queries/portraits/portraitTokenQuery.ts';
import {
  combineLatest,
  distinctUntilChanged,
  from,
  map,
  type Observable,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { keepLoadedFaces } from './keepLoadedFaces.ts';
import type { ManyFace } from './ManyFace.ts';
import { manyFacesPrototype } from './manyFacesPrototype.ts';
import { toManyFaces } from './toManyFaces.ts';

type UseManyFacesProps = {
  isEnabled$: Observable<boolean>;
  slug$: Observable<string>;
  personId$: Observable<number>;
  headshot$: Observable<string>;
};

const NONE: ReadonlyArray<ManyFace> = [];

/** A deceased person's hand of faces; empty while off, without faces, or until the token and every image have answered. */
export function useManyFaces({
  isEnabled$,
  slug$,
  personId$,
  headshot$,
}: UseManyFacesProps): Observable<ReadonlyArray<ManyFace>> {
  return isEnabled$.pipe(
    distinctUntilChanged(),
    switchMap((isEnabled) => {
      if (!isEnabled) return of(NONE);

      const token$ = useQuery(portraitTokenQuery()).pipe(
        map((result) =>
          result.status === 'pending' ? undefined : (result.data ?? null),
        ),
        distinctUntilChanged(),
      );

      return combineLatest([slug$, personId$, headshot$, token$]).pipe(
        switchMap(([slug, personId, headshot, token]) => {
          const entries = manyFacesPrototype[slug];
          if (!entries || token === undefined) return of(NONE);
          const faces = toManyFaces({
            entries,
            slug,
            personId,
            token,
            headshot,
          });
          return from(keepLoadedFaces({ faces })).pipe(startWith(NONE));
        }),
      );
    }),
  );
}
