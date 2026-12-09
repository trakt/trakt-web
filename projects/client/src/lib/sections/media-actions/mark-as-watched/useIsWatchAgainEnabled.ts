import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import { IS_DEV } from '$lib/utils/env/index.ts';
import { combineLatest, map } from 'rxjs';

export function useIsWatchAgainEnabled() {
  const { isEnabled } = useFeatureFlag();
  const { user } = useUser();

  return combineLatest([isEnabled(FeatureFlag.WatchAgain), user]).pipe(
    map(
      ([isFlagEnabled, currentUser]) =>
        isFlagEnabled && Boolean(currentUser?.isDirector || IS_DEV),
    ),
  );
}
