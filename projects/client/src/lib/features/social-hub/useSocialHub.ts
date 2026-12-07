import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';

export function useSocialHub() {
  const { isEnabled } = useFeatureFlag();
  const { user } = useUser();

  const isActive = combineLatest([isEnabled(FeatureFlag.SocialHub), user]).pipe(
    map(([isFlagOn, $user]) => isFlagOn && ($user?.isVip ?? false)),
    distinctUntilChanged(),
  );

  return { isActive };
}
