import { useQuery } from '$lib/features/query/useQuery.ts';
import type { RecapScenes } from '$lib/requests/models/RecapScenes.ts';
import { showSeasonRecapQuery } from '$lib/requests/queries/shows/showSeasonRecapQuery.ts';
import { combineLatest, map, type Observable, of, switchMap } from 'rxjs';
import { toLoadedResult } from '../_internal/toLoadedResult.ts';

type StoryScenesTarget = {
  slug: string;
  through: number;
  enabled: boolean;
};

/** The scenes of season 1 up to `through`: undefined until all loaded, null when a season has none. */
export function useStoryScenes(
  target$: Observable<StoryScenesTarget>,
): Observable<RecapScenes[] | null | undefined> {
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
        map((loaded) => {
          if (loaded.includes(undefined)) return undefined;

          const scenes = loaded.flatMap((recap) => recap?.scenes ?? []);
          return scenes.length === through ? scenes : null;
        }),
      );
    }),
  );
}
