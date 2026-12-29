import { useQuery } from '$lib/features/query/useQuery.ts';
import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { map, type Observable, of, switchMap } from 'rxjs';

type WatchableMovie = { id: number; effectiveReleaseDate: Date };

export function useWatchableMovie(
  target$: Observable<ShareTarget>,
): Observable<WatchableMovie | null> {
  return target$.pipe(
    switchMap((target) => {
      if (target.type !== 'movie' || target.year == null) return of(null);

      const { id, slug, year } = target;
      const isPastYear = year < new Date().getFullYear();
      if (isPastYear) {
        return of({ id, effectiveReleaseDate: new Date(year, 0, 1) });
      }

      return useQuery(movieSummaryQuery({ slug })).pipe(
        map(({ data }) =>
          data ? { id, effectiveReleaseDate: data.effectiveReleaseDate } : null,
        ),
      );
    }),
  );
}
