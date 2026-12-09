import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type { MediaCredits } from '$lib/requests/models/MediaCredits.ts';

export type PersonCreditRole = {
  position: CrewPosition;
  movies: number;
  shows: number;
};

type ToPersonCreditRolesProps = {
  movies: MediaCredits | Nil;
  shows: MediaCredits | Nil;
};

/**
 * Every department a person has credits in, with how many movies and shows
 * each holds, busiest first. Departments with no credits are left out.
 */
export function toPersonCreditRoles({
  movies,
  shows,
}: ToPersonCreditRolesProps): PersonCreditRole[] {
  const positions = new Set<CrewPosition>([
    ...(movies?.keys() ?? []),
    ...(shows?.keys() ?? []),
  ]);

  return Array.from(positions)
    .map((position) => ({
      position,
      movies: movies?.get(position)?.length ?? 0,
      shows: shows?.get(position)?.length ?? 0,
    }))
    .filter((role) => role.movies + role.shows > 0)
    .toSorted((a, b) => b.movies + b.shows - (a.movies + a.shows));
}
