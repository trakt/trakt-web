import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { HISTORY_DRAWER_STORAGE_KEY } from './historyDrawerStorageKey.ts';
import { readHistoryDrawerOpen } from './readHistoryDrawerOpen.ts';
import { useRememberedFlag } from './useRememberedFlag.ts';

export function useHistoryDrawer() {
  const { track } = useTrack(AnalyticsEvent.HistoryDrawerToggle);
  const { value, set, toggle } = useRememberedFlag({
    storageKey: HISTORY_DRAWER_STORAGE_KEY,
    read: ({ raw, slug }) =>
      readHistoryDrawerOpen({
        raw,
        slug,
        viewportWidth: globalThis.innerWidth ?? 0,
      }),
    onChange: (open) => track({ state: open ? 'open' : 'closed' }),
  });

  return {
    isOpen: value,
    open: () => set(true),
    close: () => set(false),
    toggle,
  };
}
