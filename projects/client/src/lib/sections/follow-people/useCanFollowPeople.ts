import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';

export function useCanFollowPeople() {
  const { user } = useUser();
  const { isEnabled } = useFeatureFlag();

  return combineLatest([user, isEnabled(FeatureFlag.FollowCastCrew)]).pipe(
    map(([$user, $isEnabled]) => $isEnabled && Boolean($user?.isVip)),
    distinctUntilChanged(),
  );
}
