import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import { useCaughtUpSeason } from '$lib/sections/summary/components/recap/useCaughtUpSeason.ts';
import { useSeasonRecap } from '$lib/sections/summary/components/recap/useSeasonRecap.ts';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';

type ProgressDrawerTarget = {
  showId: number;
  slug: string;
  seasons: ReadonlyArray<Season>;
};

/*
  Which drawer the Progress header opens. The recap drawer draws nothing until
  a finished season and its recap exist (and only for the VIP preview), so a
  header pointing at it dead-ended for everyone else - those viewers get the
  seasons drawer, where their progress lives anyway.
*/
export function useProgressDrawer(
  target: () => ProgressDrawerTarget,
  isRecapEnabled: Observable<boolean>,
) {
  const { user } = useUser();
  const target$ = fromRune(target);

  const caughtUpSeason = useCaughtUpSeason(target$);
  const { recap } = useSeasonRecap(
    combineLatest([target$, caughtUpSeason]).pipe(
      map(([{ slug }, season]) => ({
        slug,
        season: season ?? 0,
        enabled: (season ?? 0) > 0,
      })),
    ),
  );

  return combineLatest([isRecapEnabled, user, caughtUpSeason, recap]).pipe(
    map(([isEnabled, currentUser, season, result]) =>
      isEnabled && currentUser?.isVip && (season ?? 0) > 0 && result != null
        ? ('recap' as const)
        : ('seasons' as const),
    ),
    distinctUntilChanged(),
  );
}
