import { useQuery } from '$lib/features/query/useQuery.ts';
import { watchlistRuntimeQuery } from '$lib/requests/queries/users/watchlistRuntimeQuery.ts';
import { map, type Observable } from 'rxjs';

export function useWatchlistRuntime(enabled: Observable<boolean>): {
  runtime: Observable<number | undefined>;
  pace: Observable<number | null>;
} {
  const query = useQuery(
    enabled.pipe(
      map((isEnabled) => ({
        ...watchlistRuntimeQuery(),
        enabled: isEnabled,
      })),
    ),
  );

  return {
    runtime: query.pipe(map(($query) => $query.data?.runtime ?? undefined)),
    pace: query.pipe(map(($query) => $query.data?.pace ?? null)),
  };
}
