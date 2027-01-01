import { useQuery } from '$lib/features/query/useQuery.ts';
import type { SeasonRecap } from '$lib/requests/models/SeasonRecap.ts';
import { showSeasonRecapQuery } from '$lib/requests/queries/shows/showSeasonRecapQuery.ts';
import { combineLatest, map, type Observable, of, switchMap } from 'rxjs';
import { toLoadedResult } from '../_internal/toLoadedResult.ts';

type StoryRecapsTarget = {
  slug: string;
  through: number;
  enabled: boolean;
};

/** The recaps of season 1 up to `through`, without the seasons that have none. Undefined until all loaded. */
export function useStoryRecaps(
  target$: Observable<StoryRecapsTarget>,
): Observable<SeasonRecap[] | undefined> {
  return target$.pipe(
    switchMap(({ slug, through, enabled }) => {
      if (!enabled) return of(undefined);

      const recaps = Array.from({ length: through }, (_, index) =>
        useQuery(
          showSeasonRecapQuery({
            slug,
            season: index + 1,
            isVip: true,
            enabled,
          }),
        ).pipe(map(toLoadedResult)),
      );

      return combineLatest(recaps).pipe(
        map((loaded) =>
          loaded.includes(undefined)
            ? undefined
            : loaded.flatMap((recap) => recap ?? []),
        ),
      );
    }),
  );
}
