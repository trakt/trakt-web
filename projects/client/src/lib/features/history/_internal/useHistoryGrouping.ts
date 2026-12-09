import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { HISTORY_GROUPING_STORAGE_KEY } from './historyGroupingStorageKey.ts';
import { readHistoryGrouping } from './readHistoryGrouping.ts';
import { useRememberedFlag } from './useRememberedFlag.ts';

export function useHistoryGrouping() {
  const { track } = useTrack(AnalyticsEvent.HistoryGroupToggle);
  const { value, set, toggle } = useRememberedFlag({
    storageKey: HISTORY_GROUPING_STORAGE_KEY,
    read: readHistoryGrouping,
    onChange: (grouped) => track({ state: grouped ? 'on' : 'off' }),
  });

  return { isGrouped: value, setGrouped: set, toggle };
}
