import { SHOW_BINGE_WINDOW } from '../constants/index.ts';
import type { DismissedItem } from '../models/DismissedItem.ts';

export function normalizeDismissalItems(
  items: ReadonlyArray<DismissedItem | Nil>,
): DismissedItem[] {
  const cutoff = Date.now() - SHOW_BINGE_WINDOW;
  return items.filter(
    (item): item is DismissedItem => item != null && item.dismissedAt >= cutoff,
  );
}
