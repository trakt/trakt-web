import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { shareSheetStore } from './_internal/shareSheetStore.ts';
import type { ShareSheetProps } from './models/ShareSheetProps.ts';

export function useShareSheet() {
  const { track } = useTrack(AnalyticsEvent.ShareOpen);

  const open = (props: ShareSheetProps) => {
    track({ source: props.source.id, type: props.source.type });
    shareSheetStore.open(props);
  };

  return { open };
}
