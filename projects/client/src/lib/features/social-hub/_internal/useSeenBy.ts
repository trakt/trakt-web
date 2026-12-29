import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import { useAllPagesInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { mediaSocialQuery } from '$lib/requests/queries/media/mediaSocialQuery.ts';
import { map, type Observable, of, switchMap } from 'rxjs';
import { toSocialTarget } from './toSocialTarget.ts';

const SOCIAL_LIMIT = 100;
const NOBODY: ReadonlySet<number> = new Set();

export function useSeenBy(
  path$: Observable<string>,
): Observable<ReadonlySet<number>> {
  return path$.pipe(
    map(toSocialTarget),
    switchMap((target) => {
      if (target == null) return of(NOBODY);

      return useAllPagesInfiniteQuery(
        mediaSocialQuery({ ...target, limit: SOCIAL_LIMIT }),
      ).pipe(
        map(flattenQueryPages),
        map(
          (entries) =>
            new Set(
              entries
                .filter(({ watched }) => watched != null && watched.plays > 0)
                .map(({ user }) => user.id),
            ),
        ),
      );
    }),
  );
}
