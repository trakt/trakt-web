import {
  currentUserRatingsQuery,
  type UserRatings,
} from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { resolveSlurm } from '$lib/features/webview/resolveSlurm.ts';
import { map, type Observable } from 'rxjs';

export function useOwnerRatings(
  isEnabled: Observable<boolean>,
): Observable<UserRatings | Nil> {
  const slurm = resolveSlurm();
  if (!slurm) return useUser().ratings;

  return useQuery(
    isEnabled.pipe(
      map((enabled) => ({ ...currentUserRatingsQuery({ slurm }), enabled })),
    ),
  ).pipe(map(($query) => $query.data));
}
