import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { resolve } from '$lib/utils/store/resolve.ts';
import { isAtNoteLimit } from './_internal/isAtNoteLimit.ts';
import { listItemNoteDrawerStore } from './_internal/listItemNoteDrawerStore.ts';
import type { ListItemNoteTarget } from './models/ListItemNoteTarget.ts';

export function useListItemNoteDrawer() {
  const { limits, user } = useUser();
  const { track: trackGate } = useTrack(AnalyticsEvent.VipGate);

  const isAddingOverLimit = async (target: ListItemNoteTarget) => {
    if (!target.canEdit || target.notes) return false;

    const currentUser = await resolve(user);
    const usageLimits = await resolve(limits);

    return isAtNoteLimit(usageLimits, currentUser.isVip);
  };

  return {
    open: async (target: ListItemNoteTarget) => {
      if (await isAddingOverLimit(target)) {
        const currentUser = await resolve(user);
        if (!currentUser.isVip) trackGate({ feature: 'notes' });
        return;
      }

      listItemNoteDrawerStore.open(target);
    },
  };
}
