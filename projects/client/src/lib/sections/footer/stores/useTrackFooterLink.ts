import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';

export function useTrackFooterLink() {
  const { track } = useTrack(AnalyticsEvent.Link);

  return (target: string) => track({ target, source: 'footer' });
}
