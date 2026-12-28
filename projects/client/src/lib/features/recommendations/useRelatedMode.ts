import { page } from '$app/state';
import { useToggler } from '$lib/components/toggles/useToggler.ts';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';
import { AnalyticsEvent } from '../analytics/events/AnalyticsEvent.ts';
import { useTrack } from '../analytics/useTrack.ts';
import { useAuth } from '../auth/stores/useAuth.ts';

type RelatedModeValue = Parameters<
  ReturnType<typeof useToggler<'relatedMode'>>['set']
>[0];

export function useRelatedMode() {
  const { options, set, current } = useToggler('relatedMode');
  const { isAuthorized: isAvailable } = useAuth();
  const { track } = useTrack(AnalyticsEvent.RelatedMode);

  const isPersonalized = combineLatest([isAvailable, current]).pipe(
    map(
      ([$isAvailable, $current]) =>
        $isAvailable && $current.value === 'personal',
    ),
    distinctUntilChanged(),
  );

  const onModeChange = (value: RelatedModeValue) => {
    track({ mode: value, source: page.route.id ?? 'unknown' });
    set(value);
  };

  return { options, current, isAvailable, isPersonalized, onModeChange };
}
