import { useQuery } from '$lib/features/query/useQuery.ts';
import { unreadShareCountQuery } from '$lib/requests/queries/shares/unreadShareCountQuery.ts';
import { map } from 'rxjs';

export function useUnreadShareCount() {
  const count = useQuery(unreadShareCountQuery()).pipe(
    map((query) => query.data ?? 0),
  );

  return { count };
}
