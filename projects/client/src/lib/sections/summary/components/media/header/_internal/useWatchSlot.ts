import { useQuery } from '$lib/features/query/useQuery.ts';
import { movieReleasesQuery } from '$lib/requests/queries/movies/movieReleasesQuery.ts';
import { streamAllMovieQuery } from '$lib/requests/queries/movies/streamAllMovieQuery.ts';
import { streamAllShowQuery } from '$lib/requests/queries/shows/streamAllShowQuery.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { WatchSlotState } from './WatchSlotState.ts';
import { toWatchSlotState } from './toWatchSlotState.ts';

type WatchSlotTarget = {
  type: 'movie' | 'show';
  slug: string;
  country: string;
  hasLeadProvider: boolean;
  releaseDate: Date | null;
};

/*
  Null while a lookup is in flight, so the chip never flashes a wrong answer.
  The extra requests only fire when the country has no lead provider, so the
  common case costs nothing. They reuse the drawer's own query definitions
  (same keys), so opening the drawer afterwards is already cached.
*/
export function useWatchSlot(
  target$: Observable<WatchSlotTarget>,
): Observable<WatchSlotState | null> {
  const needsLookup$ = target$.pipe(map((target) => !target.hasLeadProvider));

  const releases = useQuery(
    combineLatest([target$, needsLookup$]).pipe(
      map(([{ slug, country, type }, needsLookup]) => ({
        ...movieReleasesQuery({ slug, country }),
        enabled: needsLookup && type === 'movie',
      })),
    ),
  );

  const countries = useQuery(
    combineLatest([target$, needsLookup$]).pipe(
      map(([{ slug, type }, needsLookup]) => ({
        ...(type === 'movie'
          ? streamAllMovieQuery({ slug })
          : streamAllShowQuery({ slug })),
        enabled: needsLookup,
      })),
    ),
  );

  return combineLatest([target$, releases, countries]).pipe(
    map(([target, releasesResult, countriesResult]) => {
      if (releasesResult.isLoading || countriesResult.isLoading) return null;

      return toWatchSlotState({
        mediaType: target.type,
        country: target.country,
        hasLeadProvider: target.hasLeadProvider,
        releases: releasesResult.data ?? [],
        countries: countriesResult.data ?? [],
        releaseDate: target.releaseDate,
        today: new Date(),
      });
    }),
  );
}
