import {
  currentUserFavoritesQuery,
  type UserFavorites,
} from '$lib/features/auth/queries/currentUserFavoritesQuery.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { combineLatest, map, type Observable } from 'rxjs';

type OwnerFavoritesScope = {
  isEnabled: boolean;
  slurm?: string;
};

export function useOwnerFavorites(
  scope: Observable<OwnerFavoritesScope>,
): Observable<UserFavorites | Nil> {
  const { favorites: sessionFavorites } = useUser();
  const tokenFavorites = useQuery(
    scope.pipe(
      map(({ isEnabled, slurm }) => ({
        ...currentUserFavoritesQuery({ slurm }),
        enabled: isEnabled && Boolean(slurm),
      })),
    ),
  ).pipe(map(($query) => $query.data));

  return combineLatest([scope, sessionFavorites, tokenFavorites]).pipe(
    map(([{ slurm }, $sessionFavorites, $tokenFavorites]) =>
      slurm ? $tokenFavorites : $sessionFavorites,
    ),
  );
}
