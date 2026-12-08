import type { ListItem } from '$lib/requests/models/ListItem.ts';
import type { CleanupDeckItem } from './CleanupDeckItem.ts';
import { toCleanupTarget } from './toCleanupTarget.ts';

export function toCleanupDeckItems(items: ListItem[]): CleanupDeckItem[] {
  return items.flatMap((item) => {
    if (item.type !== 'movie' && item.type !== 'show') {
      return [];
    }

    const target = toCleanupTarget(item);
    const reasons = item.cleanupReasons ?? [];

    if (!target || reasons.length === 0) {
      return [];
    }

    return [{ key: item.key, media: item.entry, reasons, target }];
  });
}
