import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '$lib/features/feature-flag/useFeatureFlag.ts';
import { useSocialHub } from '$lib/features/social-hub/useSocialHub.ts';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';

export function useWatchWith() {
  const { isEnabled } = useFeatureFlag();
  const { isActive: isHubActive } = useSocialHub();

  const isActive = combineLatest([
    isEnabled(FeatureFlag.WatchWith),
    isHubActive,
  ]).pipe(
    map(([isFlagOn, $isHubActive]) => isFlagOn && $isHubActive),
    distinctUntilChanged(),
  );

  return { isActive };
}
