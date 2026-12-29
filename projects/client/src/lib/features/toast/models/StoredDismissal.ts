import type { DismissedItem } from './DismissedItem.ts';

export type StoredDismissalsV2 = {
  version: 2;
  items: DismissedItem[];
};
