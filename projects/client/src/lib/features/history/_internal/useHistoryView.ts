import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { HISTORY_VIEW_STORAGE_KEY } from './historyViewStorageKey.ts';
import { readHistoryView } from './readHistoryView.ts';
import { useRememberedFlag } from './useRememberedFlag.ts';

export function useHistoryView() {
  const { track } = useTrack(AnalyticsEvent.HistoryViewToggle);
  const { value, set } = useRememberedFlag({
    storageKey: HISTORY_VIEW_STORAGE_KEY,
    read: readHistoryView,
    onChange: (isList) => track({ view: isList ? 'list' : 'cards' }),
  });

  return { isList: value, setList: set };
}
