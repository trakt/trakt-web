import { useQuery } from '$lib/features/query/useQuery.ts';
import { userStatsQuery } from '$lib/requests/queries/users/userStatsQuery.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { map, type Observable } from 'rxjs';

/**
 * A member's lifetime stats. Hidden profiles answer with no body, which maps
 * to null, so callers can tell "not shared" apart from zeros.
 */
export function useProfileStats(slug$: Observable<string>) {
  const query = useQuery(
    slug$.pipe(map((slug) => userStatsQuery({ slug }))),
  ).pipe(multicast());

  return {
    stats: query.pipe(map(($query) => $query.data ?? null)),
    isLoading: query.pipe(map(($query) => $query.isLoading)),
  };
}
