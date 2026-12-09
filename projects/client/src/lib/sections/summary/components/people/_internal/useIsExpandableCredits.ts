import { useAuth } from '$lib/features/auth/stores/useAuth.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import { IS_DEV } from '$lib/utils/env';
import { combineLatest, map } from 'rxjs';

export function useIsExpandableCredits() {
  const { isEnabled } = useFeatureFlag();
  const { isAuthorized } = useAuth();
  const { user } = useUser();

  return combineLatest([
    isEnabled(FeatureFlag.SeeAll3),
    isAuthorized,
    user,
  ]).pipe(
    map(
      ([isFlagEnabled, $isAuthorized, $user]) =>
        isFlagEnabled && $isAuthorized && Boolean($user?.isDirector || IS_DEV),
    ),
  );
}
