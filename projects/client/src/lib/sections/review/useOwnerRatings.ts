import {
  currentUserRatingsQuery,
  type UserRatings,
} from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { combineLatest, map, type Observable } from 'rxjs';

type OwnerRatingsScope = {
  isEnabled: boolean;
  slurm?: string;
};

export function useOwnerRatings(
  scope: Observable<OwnerRatingsScope>,
): Observable<UserRatings | Nil> {
  const { ratings: sessionRatings } = useUser();
  const tokenRatings = useQuery(
    scope.pipe(
      map(({ isEnabled, slurm }) => ({
        ...currentUserRatingsQuery({ slurm }),
        enabled: isEnabled && Boolean(slurm),
      })),
    ),
  ).pipe(map(($query) => $query.data));

  return combineLatest([scope, sessionRatings, tokenRatings]).pipe(
    map(([{ slurm }, $sessionRatings, $tokenRatings]) =>
      slurm ? $tokenRatings : $sessionRatings,
    ),
  );
}
