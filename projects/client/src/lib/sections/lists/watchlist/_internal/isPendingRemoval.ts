import { findPendingOverride } from '$lib/features/offline/findPendingOverride.ts';
import { isAddEndpoint } from '$lib/features/offline/isAddEndpoint.ts';
import type { OfflineAction } from '$lib/features/offline/models/OfflineAction.ts';
import { toMediaKey } from '$lib/features/offline/toMediaKey.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';

type IsPendingRemovalParams = {
  item: ListItem;
  actions: OfflineAction[];
};

export function isPendingRemoval({
  item,
  actions,
}: IsPendingRemovalParams): boolean {
  if (item.type !== 'movie' && item.type !== 'show') {
    return false;
  }

  const pending = findPendingOverride({
    actions,
    domain: 'watchlist',
    keys: [toMediaKey(item.type, item.entry.id)],
  });

  return pending != null && !isAddEndpoint(pending.endpoint);
}
