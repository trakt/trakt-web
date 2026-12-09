import { useQuery } from '$lib/features/query/useQuery.ts';
import { resolveSlurm } from '$lib/features/webview/resolveSlurm.ts';
import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import { yirDetailQuery } from '$lib/requests/queries/users/yirDetailQuery.ts';
import { catchError, map, type Observable, of } from 'rxjs';

type UseYirPreviousYearProps = {
  slug: string;
  year: number;
};

/**
 * Last year's review of the same profile, once this year is over: a year in
 * progress against a full one would undersell it. Null until then, or when
 * last year's review is missing or gated.
 */
export function useYirPreviousYear({
  slug,
  year,
}: UseYirPreviousYearProps): Observable<YirDetail | null> {
  if (new Date() < new Date(year + 1, 0, 1)) return of(null);

  return useQuery(
    yirDetailQuery({ slug, year: year - 1, slurm: resolveSlurm() }),
  ).pipe(
    map(($query) => $query.data ?? null),
    catchError(() => of(null)),
  );
}
