import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MediaCredits } from '$lib/requests/models/MediaCredits.ts';
import { personMovieCreditsQuery } from '$lib/requests/queries/people/personMovieCreditsQuery.ts';
import { personShowCreditsQuery } from '$lib/requests/queries/people/personShowCreditsQuery.ts';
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
  timer,
} from 'rxjs';
import type { PersonPortraitState } from './PersonPortraitState.ts';
import type { PortraitContext } from './PortraitContext.ts';
import { preloadFirstImage } from '$lib/utils/image/preloadFirstImage.ts';
import { toPersonPortraitState } from './toPersonPortraitState.ts';
import { toPortraitCredit } from './toPortraitCredit.ts';
import { toPortraitUrls } from './toPortraitUrls.ts';

const PENDING_TIMEOUT = 1500;

type UsePersonPortraitProps = {
  slug$: Observable<string>;
  personId$: Observable<number>;
  context$: Observable<PortraitContext | null>;
};

function useCredits(
  slug: string,
  context: PortraitContext,
): Observable<MediaCredits | undefined> {
  const credits$ =
    context.media === 'movie'
      ? useQuery(personMovieCreditsQuery({ slug, filter: {} }))
      : useQuery(personShowCreditsQuery({ slug, filter: {} }));

  return credits$.pipe(map((result) => result.data));
}

/**
 * The character portrait a cast tap arrived with: pending while it resolves
 * (up to a safety timeout), ready once its image has loaded, none without a
 * context or when no image loads.
 * The label reads the credits the filmography already runs.
 */
export function usePersonPortrait({
  slug$,
  personId$,
  context$,
}: UsePersonPortraitProps): Observable<PersonPortraitState> {
  const url$ = combineLatest([context$, personId$]).pipe(
    switchMap(([context, personId]) => {
      if (!context) return of(null);

      return useQuery(portraitTokenQuery()).pipe(
        map((result) =>
          result.status === 'pending' ? undefined : (result.data ?? null),
        ),
        distinctUntilChanged(),
        switchMap((token) => {
          if (token === undefined) return of(undefined);
          if (!token) return of(null);

          return from(
            preloadFirstImage({
              urls: toPortraitUrls({ context, personId, token }),
            }),
          );
        }),
        startWith(undefined),
      );
    }),
    startWith(undefined),
    distinctUntilChanged(),
  );

  const credit$ = combineLatest([slug$, context$]).pipe(
    switchMap(([slug, context]) => {
      if (!context) return of(null);

      return useCredits(slug, context).pipe(
        map((credits) => toPortraitCredit({ credits, mediaId: context.id })),
      );
    }),
    startWith(null),
  );

  const isTimedOut$ = context$.pipe(
    switchMap((context) =>
      context
        ? timer(PENDING_TIMEOUT).pipe(
            map(() => true),
            startWith(false),
          )
        : of(false),
    ),
  );

  return combineLatest([context$, url$, credit$, isTimedOut$]).pipe(
    map(([context, url, credit, isTimedOut]) =>
      toPersonPortraitState({
        hasContext: context != null,
        isTimedOut,
        portrait:
          url == null
            ? url
            : {
                url,
                character: credit?.character ?? null,
                title: credit?.title ?? null,
              },
      }),
    ),
  );
}
