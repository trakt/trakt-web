import { useQuery } from '$lib/features/query/useQuery.ts';
import { userStatsQuery } from '$lib/requests/queries/users/userStatsQuery.ts';
import { map, type Observable } from 'rxjs';

export function useNetworkCounts(slug: Observable<string>) {
  const query = useQuery(
    slug.pipe(map(($slug) => userStatsQuery({ slug: $slug }))),
  );

  return {
    network: query.pipe(map(($query) => $query.data?.network ?? null)),
    isLoading: query.pipe(map(($query) => $query.isLoading)),
  };
}
