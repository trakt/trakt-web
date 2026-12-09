import { useAuth } from '$lib/features/auth/stores/useAuth.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import { IS_DEV } from '$lib/utils/env/index.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  type Observable,
  of,
  switchMap,
} from 'rxjs';
import type { AwardsTarget } from './models/AwardsTarget.ts';
import type { PersonAwardWin } from './models/PersonAwardWin.ts';
import { toPersonAwardWins } from './_internal/toPersonAwardWins.ts';
import { useAwards } from './useAwards.ts';

const NO_WINS: ReadonlyMap<string, PersonAwardWin> = new Map();

/**
 * Who won what for a title, keyed by person slug, for marking winners on the
 * cast and in the people drawer. Empty unless the viewer sees awards (the
 * Awards flag, for directors), and then the awards are never fetched.
 */
export function usePersonAwardWins(
  target$: Observable<AwardsTarget | null>,
): Observable<ReadonlyMap<string, PersonAwardWin>> {
  const { isEnabled } = useFeatureFlag();
  const { isAuthorized } = useAuth();
  const { user } = useUser();
  const { nominations } = useAwards(
    target$.pipe(filter((target) => target != null)),
  );

  const canSeeAwards = combineLatest([
    isEnabled(FeatureFlag.Awards),
    isAuthorized,
    user,
  ]).pipe(
    map(
      ([isFlagEnabled, isSignedIn, $user]) =>
        isFlagEnabled && isSignedIn && ($user?.isDirector || IS_DEV),
    ),
    distinctUntilChanged(),
  );

  return combineLatest([canSeeAwards, target$]).pipe(
    switchMap(([canSee, target]) =>
      canSee && target != null
        ? nominations.pipe(map(toPersonAwardWins))
        : of(NO_WINS),
    ),
    multicast(),
  );
}
