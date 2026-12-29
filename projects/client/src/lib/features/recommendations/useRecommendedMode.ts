import { page } from '$app/state';
import { useToggler } from '$lib/components/toggles/useToggler.ts';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';
import { AnalyticsEvent } from '../analytics/events/AnalyticsEvent.ts';
import { useTrack } from '../analytics/useTrack.ts';
import { useUser } from '../auth/stores/useUser.ts';
import { FeatureFlag } from '../feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '../feature-flag/useFeatureFlag.ts';

export function useRecommendedMode() {
  const { options, set, current } = useToggler('recommendedMode');
  const { user } = useUser();
  const { isEnabled } = useFeatureFlag();
  const { track } = useTrack(AnalyticsEvent.RecommendedMode);

  const isAvailable = combineLatest([
    user,
    isEnabled(FeatureFlag.AnticipatedRecommendations),
    isEnabled(FeatureFlag.FollowCastCrew),
  ]).pipe(
    map(
      ([$user, $isAnticipatedEnabled, $isFollowEnabled]) =>
        ($isAnticipatedEnabled && Boolean($user?.isVip || $user?.isDirector)) ||
        ($isFollowEnabled && Boolean($user?.isVip)),
    ),
    distinctUntilChanged(),
  );

  const isAnticipated = combineLatest([isAvailable, current]).pipe(
    map(
      ([$isAvailable, $current]) =>
        $isAvailable && $current.value === 'coming-soon',
    ),
    distinctUntilChanged(),
  );

  const onModeChange = (value: Parameters<typeof set>[0]) => {
    track({ mode: value, source: page.route.id ?? 'unknown' });
    set(value);
  };

  return { options, current, isAvailable, isAnticipated, onModeChange };
}
