import { goto } from '$app/navigation';
import { page } from '$app/state';
import { useToggler } from '$lib/components/toggles/useToggler.ts';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';
import { AnalyticsEvent } from '../analytics/events/AnalyticsEvent.ts';
import { useTrack } from '../analytics/useTrack.ts';
import { useUser } from '../auth/stores/useUser.ts';
import { FeatureFlag } from '../feature-flag/models/FeatureFlag.ts';
import { useFeatureFlag } from '../feature-flag/useFeatureFlag.ts';
import { useParameters } from '../parameters/useParameters.ts';

const RECOMMENDED_MODE_PARAM = 'recommended_mode';

type UseRecommendedModeProps = {
  /** `page` keeps the choice in the URL and only starts from the saved one. */
  scope?: 'saved' | 'page';
};

export function useRecommendedMode({
  scope = 'saved',
}: UseRecommendedModeProps = {}) {
  const { options, set, current: saved } = useToggler('recommendedMode');
  const { url } = useParameters();
  const { user } = useUser();
  const { isEnabled } = useFeatureFlag();
  const { track } = useTrack(AnalyticsEvent.RecommendedMode);

  const current = combineLatest([saved, url]).pipe(
    map(([$saved, $url]) => {
      if (scope === 'saved') return $saved;

      const requested = $url.searchParams.get(RECOMMENDED_MODE_PARAM);
      return options.find(({ value }) => value === requested) ?? $saved;
    }),
    distinctUntilChanged((a, b) => a.value === b.value),
  );

  const setOnPage = (value: Parameters<typeof set>[0]) => {
    const next = new URL(page.url);
    next.searchParams.set(RECOMMENDED_MODE_PARAM, value);
    goto(next, { replaceState: true, noScroll: true, keepFocus: true });
  };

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
    if (scope === 'page') return setOnPage(value);

    set(value);
  };

  return { options, current, isAvailable, isAnticipated, onModeChange };
}
